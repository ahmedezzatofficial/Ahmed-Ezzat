import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Image as ImageIcon, 
  Briefcase, 
  Plus, 
  Trash2, 
  Edit2, 
  LogOut,
  Save,
  Globe,
  LogIn,
  Loader2,
  BarChart3,
  DollarSign,
  Users,
  X as CloseIcon,
  MessageSquare,
  Building2,
  Upload,
  Mail,
  CheckCircle2,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Share2,
  Palette,
  FileText
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { storage, auth, db, collection, onSnapshot, query, orderBy, setDoc, doc, deleteDoc, signInWithPopup, googleProvider, signOut, handleFirestoreError, OperationType, getDoc } from '../firebase';
import { ref, uploadBytes, getDownloadURL, uploadBytesResumable } from 'firebase/storage';
import { Project, Service, Testimonial, Partner, Article, Product, UserProfile } from '../types';
import { toast, Toaster } from 'react-hot-toast';

import { PROJECTS, SERVICES, TESTIMONIALS, PARTNERS } from '../constants';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'projects' | 'services' | 'links' | 'testimonials' | 'partners' | 'messages' | 'hero' | 'about' | 'settings' | 'media' | 'theme' | 'articles' | 'products' | 'users' | 'pages' | 'categories'>('stats');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [mediaAssets, setMediaAssets] = useState<any[]>([]);
  const [links, setLinks] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [heroContent, setHeroContent] = useState<any>(null);
  const [aboutContent, setAboutContent] = useState<any>(null);
  const [siteSettings, setSiteSettings] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'project' | 'service' | 'testimonial' | 'partner' | 'article' | 'product' | 'user' | 'page' | 'category' | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaPickerTarget, setMediaPickerTarget] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ collection: string, id: string, title?: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const [themeSettings, setThemeSettings] = useState<any>(null);

  // Predefined Social Platforms
  const SOCIAL_PLATFORMS = [
    { id: 'facebook', label: 'Facebook', icon: Facebook },
    { id: 'instagram', label: 'Instagram', icon: Instagram },
    { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
    { id: 'linkedin', label: 'LinkedIn', icon: Linkedin },
    { id: 'twitter', label: 'Twitter (X)', icon: Twitter },
    { id: 'tiktok', label: 'TikTok', icon: Share2 },
    { id: 'youtube', label: 'YouTube', icon: Globe },
    { id: 'behance', label: 'Behance', icon: Palette },
  ];

  // Mock Stats Data
  const statsData = [
    { name: 'Jan', views: 400, projects: 2 },
    { name: 'Feb', views: 300, projects: 1 },
    { name: 'Mar', views: 600, projects: 3 },
    { name: 'Apr', views: 800, projects: 4 },
    { name: 'May', views: 500, projects: 2 },
    { name: 'Jun', views: 900, projects: 5 },
  ];

  const seedData = async () => {
    setIsSeeding(true);
    try {
      for (const project of PROJECTS) {
        await setDoc(doc(db, 'projects', project.id), { ...project, order: PROJECTS.indexOf(project) });
      }
      for (const service of SERVICES) {
        await setDoc(doc(db, 'services', service.title.replace(/\s+/g, '-').toLowerCase()), { 
          ...service, 
          icon: service.icon,
          order: SERVICES.indexOf(service) 
        });
      }
      for (const testimonial of TESTIMONIALS) {
        await setDoc(doc(db, 'testimonials', testimonial.name.replace(/\s+/g, '-').toLowerCase()), { 
          ...testimonial, 
          order: TESTIMONIALS.indexOf(testimonial) 
        });
      }
      for (const partner of PARTNERS) {
        await setDoc(doc(db, 'partners', partner.id), { 
          ...partner, 
          order: PARTNERS.indexOf(partner) 
        });
      }
      const initialLinks = [
        { label: 'WhatsApp', value: '+2 010 2160 8797', order: 0 },
        { label: 'Email', value: 'ahmed.ezzat.once@gmail.com', order: 1 },
        { label: 'Behance', value: 'https://www.behance.net/ahmedezzat8', order: 2 },
        { label: 'Instagram', value: 'https://www.instagram.com/ahmedezzat.official', order: 3 },
        { label: 'Facebook', value: 'https://www.facebook.com/Ahmed.Ezzat.Designs', order: 4 },
        { label: 'LinkedIn', value: 'https://www.linkedin.com/in/ahmedezzat10/', order: 5 },
      ];
      for (const link of initialLinks) {
        await setDoc(doc(db, 'socialLinks', link.label.toLowerCase()), link);
      }
      toast.success('Data seeded successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed');
    } finally {
      setIsSeeding(false);
    }
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        const isAdminEmail = currentUser.email === 'ahmed.ezzat.once@gmail.com';
        if (isAdminEmail) {
          setIsAdmin(true);
          setUser(currentUser);
          localStorage.setItem('admin_auth', 'true');
        } else {
          try {
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            if (userDoc.exists() && userDoc.data().role === 'admin') {
              setIsAdmin(true);
              setUser(currentUser);
              localStorage.setItem('admin_auth', 'true');
            } else {
              setIsAdmin(false);
              setUser(null);
              localStorage.removeItem('admin_auth');
            }
          } catch (error) {
            console.error('Error checking admin role:', error);
            setIsAdmin(false);
            setUser(null);
          }
        }
      } else {
        setIsAdmin(false);
        setUser(null);
        localStorage.removeItem('admin_auth');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsSaving(true);
    try {
      // Use Firebase Auth instead of mock login
      const { signInWithEmailAndPassword } = await import('firebase/auth');
      // We assume the user has an account with email username@portfolio.com or similar
      // But actually, it's better to just use Google Login.
      // I'll keep this but it might fail if they haven't set up email/pass.
      await signInWithEmailAndPassword(auth, `${username}@portfolio.com`, password);
      toast.success('Welcome back!');
    } catch (error: any) {
      setLoginError('Invalid credentials or login failed.');
      toast.error('Login failed: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoginError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const currentUser = result.user;
      const isAdminEmail = currentUser.email === 'ahmed.ezzat.once@gmail.com';
      
      if (isAdminEmail) {
        setIsAdmin(true);
        localStorage.setItem('admin_auth', 'true');
        toast.success('Welcome, Admin!');
      } else {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists() && userDoc.data().role === 'admin') {
          setIsAdmin(true);
          localStorage.setItem('admin_auth', 'true');
          toast.success('Welcome, Admin!');
        } else {
          setIsAdmin(false);
          toast.error('You do not have admin access.');
          await signOut(auth);
        }
      }
    } catch (error: any) {
      setLoginError(error.message);
      toast.error('Login failed: ' + error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsAdmin(false);
      setUser(null);
      localStorage.removeItem('admin_auth');
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      setIsAdmin(false);
      setUser(null);
      localStorage.removeItem('admin_auth');
    }
  };

  const handleDirectMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsSaving(true);
    try {
      const url = await handleFileUpload(file, 'Media Asset');
      const assetId = Date.now().toString();
      const assetData = {
        id: assetId,
        url,
        name: file.name,
        type: file.type,
        size: file.size,
        createdAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'media', assetId), assetData);
      toast.success('Media uploaded and saved to library!');
    } catch (error) {
      console.error('Media upload error:', error);
      toast.error('Failed to upload media.');
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) return;

    const pq = query(collection(db, 'projects'), orderBy('order', 'asc'));
    const punsubscribe = onSnapshot(pq, (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'projects'));

    const sq = query(collection(db, 'services'), orderBy('order', 'asc'));
    const sunsubscribe = onSnapshot(sq, (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'services'));

    const tq = query(collection(db, 'testimonials'), orderBy('order', 'asc'));
    const tunsubscribe = onSnapshot(tq, (snapshot) => {
      setTestimonials(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Testimonial)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'testimonials'));

    const paq = query(collection(db, 'partners'), orderBy('order', 'asc'));
    const paunsubscribe = onSnapshot(paq, (snapshot) => {
      setPartners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Partner)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'partners'));

    const lq = query(collection(db, 'socialLinks'), orderBy('order', 'asc'));
    const lunsubscribe = onSnapshot(lq, (snapshot) => {
      setLinks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'socialLinks'));

    const mq = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
    const munsubscribe = onSnapshot(mq, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'messages'));

    const hunsubscribe = onSnapshot(doc(db, 'content', 'hero'), (doc) => {
      if (doc.exists()) setHeroContent(doc.data());
    }, (error) => handleFirestoreError(error, OperationType.GET, 'content/hero'));

    const aunsubscribe = onSnapshot(doc(db, 'content', 'about'), (doc) => {
      if (doc.exists()) setAboutContent(doc.data());
    }, (error) => handleFirestoreError(error, OperationType.GET, 'content/about'));

    const sunsubscribe_settings = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) setSiteSettings(doc.data());
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/global'));

    const tunsubscribe_theme = onSnapshot(doc(db, 'settings', 'theme'), (doc) => {
      if (doc.exists()) setThemeSettings(doc.data());
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/theme'));

    const arq = query(collection(db, 'articles'), orderBy('createdAt', 'desc'));
    const arunsubscribe = onSnapshot(arq, (snapshot) => {
      setArticles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Article)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'articles'));

    const prq = query(collection(db, 'products'), orderBy('order', 'asc'));
    const prunsubscribe = onSnapshot(prq, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'products'));

    const usq = query(collection(db, 'users'), orderBy('displayName', 'asc'));
    const usunsubscribe = onSnapshot(usq, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as any)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'users'));

    const paq_pages = query(collection(db, 'pages'), orderBy('order', 'asc'));
    const paunsubscribe_pages = onSnapshot(paq_pages, (snapshot) => {
      setPages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'pages'));

    const caq = query(collection(db, 'categories'), orderBy('name', 'asc'));
    const caunsubscribe = onSnapshot(caq, (snapshot) => {
      setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'categories'));

    const meq = query(collection(db, 'media'), orderBy('createdAt', 'desc'));
    const meunsubscribe = onSnapshot(meq, (snapshot) => {
      setMediaAssets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'media'));

    return () => {
      punsubscribe();
      sunsubscribe();
      tunsubscribe();
      paunsubscribe();
      lunsubscribe();
      munsubscribe();
      hunsubscribe();
      aunsubscribe();
      sunsubscribe_settings();
      tunsubscribe_theme();
      arunsubscribe();
      prunsubscribe();
      usunsubscribe();
      paunsubscribe_pages();
      caunsubscribe();
      meunsubscribe();
    };
  }, [isAdmin]);

  const handleFileUpload = async (file: File, label: string): Promise<string> => {
    // File size validation (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      toast.error(`${label}: File is too large (max 50MB)`);
      throw new Error(`File too large: ${file.name}`);
    }

    const storageRef = ref(storage, `uploads/${Date.now()}-${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          setUploadProgress(prev => ({ ...prev, [label]: progress }));
        },
        (error) => {
          console.error('Upload failed:', error);
          toast.error(`${label}: Upload failed. ${error.message}`);
          reject(error);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            setUploadProgress(prev => ({ ...prev, [label]: 100 }));
            resolve(downloadURL);
          } catch (error) {
            console.error('Failed to get download URL:', error);
            reject(error);
          }
        }
      );
    });
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalType) return;
    setIsSaving(true);
    setUploadProgress({});
    
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const data: any = {};
    formData.forEach((value, key) => {
      if (!(value instanceof File)) {
        data[key] = value;
      }
    });
    
    // Handle File Uploads
    const imageFile = (form.querySelector('input[name="imageFile"]') as HTMLInputElement)?.files?.[0];
    const avatarFile = (form.querySelector('input[name="avatarFile"]') as HTMLInputElement)?.files?.[0];
    const logoFile = (form.querySelector('input[name="logoFile"]') as HTMLInputElement)?.files?.[0];
    const galleryFiles = (form.querySelector('input[name="galleryFiles"]') as HTMLInputElement)?.files;
    const galleryUrlsInput = (form.querySelector('input[name="galleryUrls"]') as HTMLInputElement)?.value;

    try {
      const uploadPromises: Promise<any>[] = [];
      const uploadKeys: string[] = [];

      if (imageFile) {
        uploadPromises.push(handleFileUpload(imageFile, 'Main Image'));
        uploadKeys.push('image');
      }
      if (avatarFile) {
        uploadPromises.push(handleFileUpload(avatarFile, 'Avatar'));
        uploadKeys.push('avatar');
      }
      if (logoFile) {
        uploadPromises.push(handleFileUpload(logoFile, 'Logo'));
        uploadKeys.push('logo');
      }
      
      if (galleryFiles && galleryFiles.length > 0) {
        for (let i = 0; i < galleryFiles.length; i++) {
          uploadPromises.push(handleFileUpload(galleryFiles[i], `Gallery ${i+1}`));
          uploadKeys.push(`gallery_${i}`);
        }
      }

      const uploadResults = await Promise.all(uploadPromises);
      
      // Map results back to data
      const uploadedGalleryUrls: string[] = [];
      uploadResults.forEach((url, idx) => {
        const key = uploadKeys[idx];
        if (key.startsWith('gallery_')) {
          uploadedGalleryUrls.push(url);
        } else {
          data[key] = url;
        }
      });

      // Handle Gallery: Merge existing, text input, and newly uploaded files
      const manualGalleryUrls = galleryUrlsInput?.split(',').map((g: string) => g.trim()).filter(Boolean) || [];
      
      if (uploadedGalleryUrls.length > 0 || manualGalleryUrls.length > 0) {
        // If we have new uploads or manual input, we use them. 
        // If it's a new item, just these. If editing, we might want to keep old ones too.
        // Let's assume manual input + new uploads is the full new set, 
        // but we filter out duplicates and keep existing if not explicitly changed.
        const combinedGallery = Array.from(new Set([...manualGalleryUrls, ...uploadedGalleryUrls]));
        if (combinedGallery.length > 0) {
          data.gallery = combinedGallery;
        }
      }

      // Handle specific fields
      if (modalType === 'project') {
        data.colors = data.colors?.split(',').map((c: string) => c.trim()).filter(Boolean) || [];
        data.fonts = data.fonts?.split(',').map((f: string) => f.trim()).filter(Boolean) || [];
        if (!data.gallery) {
           data.gallery = data.galleryUrls?.split(',').map((g: string) => g.trim()).filter(Boolean) || [];
        }
        data.id = editingItem?.id || data.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
        data.order = editingItem?.order ?? projects.length;
      } else if (modalType === 'service') {
        data.id = editingItem?.id || data.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
        data.order = editingItem?.order ?? services.length;
      } else if (modalType === 'testimonial') {
        data.id = editingItem?.id || Date.now().toString();
        data.order = editingItem?.order ?? testimonials.length;
      } else if (modalType === 'partner') {
        data.id = editingItem?.id || Date.now().toString();
        data.order = editingItem?.order ?? partners.length;
      } else if (modalType === 'article') {
        data.id = editingItem?.id || data.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
        data.createdAt = editingItem?.createdAt || new Date().toISOString();
        data.updatedAt = new Date().toISOString();
        data.order = editingItem?.order ?? articles.length;
      } else if (modalType === 'product') {
        data.id = editingItem?.id || data.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
        data.order = editingItem?.order ?? products.length;
        data.price = Number(data.price) || 0;
        data.stock = Number(data.stock) || 0;
      } else if (modalType === 'user') {
        data.uid = editingItem?.uid || data.uid;
        data.createdAt = editingItem?.createdAt || new Date().toISOString();
        data.lastLogin = editingItem?.lastLogin || new Date().toISOString();
      } else if (modalType === 'page') {
        data.id = editingItem?.id || data.slug.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
        data.updatedAt = new Date().toISOString();
        data.order = editingItem?.order ?? pages.length;
      } else if (modalType === 'category') {
        data.id = editingItem?.id || data.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
      }

      const collectionName = 
        modalType === 'project' ? 'projects' : 
        modalType === 'service' ? 'services' : 
        modalType === 'testimonial' ? 'testimonials' : 
        modalType === 'partner' ? 'partners' :
        modalType === 'article' ? 'articles' :
        modalType === 'product' ? 'products' : 
        modalType === 'page' ? 'pages' :
        modalType === 'category' ? 'categories' : 'users';

      // Final validation before saving
      if (modalType === 'partner' && !data.logo) {
        toast.error("Logo is required for partners.");
        setIsSaving(false);
        return;
      }
      if ((modalType === 'project' || modalType === 'article' || modalType === 'product' || modalType === 'page') && !data.image) {
        toast.error("Main image is required.");
        setIsSaving(false);
        return;
      }
      if (modalType === 'testimonial' && !data.avatar) {
        toast.error("Avatar is required for testimonials.");
        setIsSaving(false);
        return;
      }

      const docId = modalType === 'user' ? data.uid : data.id;
      await setDoc(doc(db, collectionName, docId), data, { merge: true });
      toast.success(`${modalType.charAt(0).toUpperCase() + modalType.slice(1)} saved successfully!`);
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to save item. Please check your connection.");
      
      const collectionName = 
        modalType === 'project' ? 'projects' : 
        modalType === 'service' ? 'services' : 
        modalType === 'testimonial' ? 'testimonials' : 
        modalType === 'partner' ? 'partners' :
        modalType === 'article' ? 'articles' :
        modalType === 'product' ? 'products' : 
        modalType === 'page' ? 'pages' :
        modalType === 'category' ? 'categories' : 'users';
        
      const docId = modalType === 'user' ? data.uid : data.id;
      handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${docId || 'new'}`);
    } finally {
      setIsSaving(false);
      setUploadProgress({});
    }
  };

  const handleSaveContent = async (collectionName: string, docId: string, e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setUploadProgress({});
    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);
    const data: any = {};
    formData.forEach((value, key) => {
      if (!(value instanceof File)) {
        data[key] = value;
      }
    });

    const imageFile = (form.querySelector('input[name="imageFile"]') as HTMLInputElement)?.files?.[0];
    const logoFile = (form.querySelector('input[name="logoFile"]') as HTMLInputElement)?.files?.[0];
    const faviconFile = (form.querySelector('input[name="faviconFile"]') as HTMLInputElement)?.files?.[0];

    try {
      if (imageFile) {
        data.image = await handleFileUpload(imageFile, 'Image');
      }
      if (logoFile) {
        data.logo = await handleFileUpload(logoFile, 'Logo');
      }
      if (faviconFile) {
        data.favicon = await handleFileUpload(faviconFile, 'Favicon');
      }

      await setDoc(doc(db, collectionName, docId), data, { merge: true });
      toast.success('Content updated successfully! | تم تحديث المحتوى بنجاح');
    } catch (error) {
      console.error("Save content error:", error);
      toast.error("Failed to update content. | فشل تحديث المحتوى");
      handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${docId}`);
    } finally {
      setIsSaving(false);
      setUploadProgress({});
    }
  };

  const openModal = (type: 'project' | 'service' | 'testimonial' | 'partner' | 'article' | 'product' | 'user' | 'page' | 'category', item: any = null) => {
    setModalType(type);
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleSaveLink = async (label: string, value: string) => {
    try {
      await setDoc(doc(db, 'socialLinks', label.toLowerCase()), { 
        label, 
        value, 
        order: SOCIAL_PLATFORMS.findIndex(p => p.label === label) 
      }, { merge: true });
      toast.success(`${label} updated successfully!`);
    } catch (error) {
      toast.error(`Failed to update ${label}`);
      handleFirestoreError(error, OperationType.WRITE, `socialLinks/${label.toLowerCase()}`);
    }
  };

  const handleDelete = async (collectionName: string, id: string) => {
    try {
      await deleteDoc(doc(db, collectionName, id));
      toast.success('Item deleted successfully');
      setDeleteConfirm(null);
    } catch (error) {
      toast.error('Failed to delete item');
      handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center">
        <Loader2 className="text-gold animate-spin" size={48} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center p-6">
        <Toaster position="top-right" />
        <div className="max-w-md w-full bg-white/5 border border-white/10 p-12 rounded-3xl text-center backdrop-blur-xl">
          <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-8">
            <LayoutDashboard className="text-gold" size={40} />
          </div>
          <h1 className="text-3xl font-serif italic text-white mb-4">Admin Access</h1>
          <p className="text-zinc-400 mb-8">Please enter your credentials to manage the portfolio.</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2 text-left">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Username</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" 
                placeholder="Username"
                required
              />
            </div>
            <div className="space-y-2 text-left">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" 
                placeholder="Password"
                required
              />
            </div>
            <button 
              type="submit"
              className="w-full flex items-center justify-center gap-3 bg-gold text-navy py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-all mt-6"
            >
              <LogIn size={18} /> Login
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/10">
            <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-4">Alternative Login</p>
            <button 
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 bg-white/5 text-white py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-white/10 transition-all"
            >
              <Globe size={14} /> Sign in with Google
            </button>
          </div>

          {loginError && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <p className="text-red-400 text-xs leading-relaxed">{loginError}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000121] text-white flex">
      <Toaster position="top-right" />
      
      {/* Media Picker Modal */}
      {isMediaPickerOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-navy/90 backdrop-blur-md">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#000121] border border-white/10 w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]"
          >
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-xl font-serif italic">Select from Media Library | اختر من المكتبة</h3>
              <button onClick={() => setIsMediaPickerOpen(false)} className="text-zinc-500 hover:text-white transition-colors">
                <CloseIcon size={24} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {mediaAssets.map((asset) => (
                  <div 
                    key={asset.id}
                    onClick={() => {
                      if (mediaPickerTarget) {
                        const input = document.getElementById(`url-input-${modalType}`) as HTMLInputElement;
                        if (input) input.value = asset.url;
                      }
                      setIsMediaPickerOpen(false);
                    }}
                    className="group relative aspect-square bg-navy/30 rounded-xl overflow-hidden border border-white/5 hover:border-gold/50 transition-all cursor-pointer"
                  >
                    {asset.type?.startsWith('image/') ? (
                      <img src={asset.url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-navy/50">
                        <ImageIcon size={24} className="text-gold" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-white">Select | اختيار</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-navy/90 backdrop-blur-md">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#000121] border border-white/10 w-full max-w-md rounded-3xl p-8 shadow-2xl text-center"
          >
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 className="text-red-500" size={40} />
            </div>
            <h3 className="text-2xl font-serif italic mb-2">Delete Item? | حذف العنصر؟</h3>
            <p className="text-zinc-400 mb-8">
              Are you sure you want to delete <span className="text-white font-bold">"{deleteConfirm.title || deleteConfirm.id}"</span>? 
              This action cannot be undone.
              <br />
              <span dir="rtl" className="block mt-2">هل أنت متأكد من حذف "{deleteConfirm.title || deleteConfirm.id}"؟ لا يمكن التراجع عن هذا الإجراء.</span>
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setDeleteConfirm(null)}
                className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors font-bold"
              >
                Cancel | إلغاء
              </button>
              <button 
                onClick={() => handleDelete(deleteConfirm.collection, deleteConfirm.id)}
                className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-xl transition-colors font-bold text-white"
              >
                Delete | حذف
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-72 border-r border-white/10 p-6 flex flex-col bg-navy/80 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-gold rounded-xl flex items-center justify-center shadow-lg shadow-gold/20">
            <LayoutDashboard className="text-navy" size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tighter uppercase leading-none">Admin Panel</h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1">Ahmed Ezzat Designs</p>
          </div>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto no-scrollbar pr-2">
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-bold mb-4 px-4">General | عام</p>
            <div className="space-y-1">
              {[
                { id: 'stats', icon: BarChart3, label: 'Statistics', labelAr: 'الإحصائيات' },
                { id: 'media', icon: ImageIcon, label: 'Media Library', labelAr: 'الوسائط' },
                { id: 'settings', icon: Globe, label: 'Site Settings', labelAr: 'إعدادات الموقع' },
                { id: 'theme', icon: Palette, label: 'Theme Settings', labelAr: 'المظهر' },
                { id: 'hero', icon: ImageIcon, label: 'Hero Section', labelAr: 'قسم الهيرو' },
                { id: 'about', icon: Users, label: 'About Me', labelAr: 'من أنا' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                    activeTab === tab.id ? 'bg-gold text-navy shadow-lg shadow-gold/20' : 'text-zinc-400 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <tab.icon size={18} />
                    <span>{tab.label}</span>
                  </div>
                  <span className="text-[10px] opacity-50 group-hover:opacity-100 transition-opacity">{tab.labelAr}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-bold mb-4 px-4">Content | المحتوى</p>
            <div className="space-y-1">
              {[
                { id: 'projects', icon: Briefcase, label: 'Projects', labelAr: 'المشاريع' },
                { id: 'services', icon: Palette, label: 'Services', labelAr: 'الخدمات' },
                { id: 'pages', icon: FileText, label: 'Pages', labelAr: 'الصفحات' },
                { id: 'articles', icon: FileText, label: 'Articles', labelAr: 'المقالات' },
                { id: 'products', icon: DollarSign, label: 'Products', labelAr: 'المنتجات' },
                { id: 'categories', icon: LayoutDashboard, label: 'Categories', labelAr: 'التصنيفات' },
                { id: 'testimonials', icon: MessageSquare, label: 'Reviews', labelAr: 'الآراء' },
                { id: 'partners', icon: Building2, label: 'Partners', labelAr: 'الشركاء' },
                { id: 'users', icon: Users, label: 'Users', labelAr: 'المستخدمين' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                    activeTab === tab.id ? 'bg-gold text-navy shadow-lg shadow-gold/20' : 'text-zinc-400 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <tab.icon size={18} />
                    <span>{tab.label}</span>
                  </div>
                  <span className="text-[10px] opacity-50 group-hover:opacity-100 transition-opacity">{tab.labelAr}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-bold mb-4 px-4">Communication | التواصل</p>
            <div className="space-y-1">
              {[
                { id: 'messages', icon: Mail, label: 'Messages', labelAr: 'الرسائل' },
                { id: 'links', icon: Share2, label: 'Social Links', labelAr: 'روابط التواصل' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                    activeTab === tab.id ? 'bg-gold text-navy shadow-lg shadow-gold/20' : 'text-zinc-400 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <tab.icon size={18} />
                    <span>{tab.label}</span>
                  </div>
                  <span className="text-[10px] opacity-50 group-hover:opacity-100 transition-opacity">{tab.labelAr}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>

        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-4 rounded-xl text-sm font-bold text-red-400 hover:bg-red-400/10 transition-all mt-6 border border-red-400/20"
        >
          <LogOut size={18} />
          Logout | تسجيل الخروج
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-12 overflow-y-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-4xl font-serif italic capitalize text-white">
              {activeTab === 'stats' ? 'Dashboard Overview' : 
               activeTab === 'hero' ? 'Hero Section' :
               activeTab === 'about' ? 'About Me' :
               activeTab === 'media' ? 'Media Library' :
               activeTab === 'theme' ? 'Theme Settings' :
               activeTab === 'pages' ? 'Pages Management' :
               activeTab === 'categories' ? 'Categories' :
               activeTab === 'settings' ? 'Site Settings' : activeTab}
            </h2>
            <p className="text-zinc-500 text-sm mt-1">
              {activeTab === 'stats' ? 'Welcome back, Ahmed. Here is what is happening.' : 
               `Manage your ${activeTab} content and settings.`}
            </p>
          </div>
          <div className="flex gap-4">
            {['projects', 'services', 'testimonials', 'partners', 'articles', 'products', 'users', 'pages', 'categories'].includes(activeTab) && (
              <button 
                onClick={() => openModal(
                  activeTab === 'projects' ? 'project' : 
                  activeTab === 'services' ? 'service' : 
                  activeTab === 'testimonials' ? 'testimonial' : 
                  activeTab === 'partners' ? 'partner' :
                  activeTab === 'articles' ? 'article' :
                  activeTab === 'products' ? 'product' : 
                  activeTab === 'pages' ? 'page' :
                  activeTab === 'categories' ? 'category' : 'user'
                )}
                className="flex items-center gap-2 bg-gold text-navy px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-white transition-all shadow-lg shadow-gold/20"
              >
                <Plus size={16} /> Add New | إضافة جديد
              </button>
            )}
            {projects.length === 0 && activeTab === 'projects' && (
              <button 
                onClick={seedData}
                disabled={isSeeding}
                className="flex items-center gap-2 bg-white/5 text-white px-6 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-white/10 transition-all disabled:opacity-50"
              >
                {isSeeding ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} Seed Initial Data
              </button>
            )}
          </div>
        </header>

        {/* Search & Filter Bar */}
        {['projects', 'services', 'testimonials', 'partners', 'articles', 'products', 'users', 'messages'].includes(activeTab) && (
          <div className="mb-8 flex flex-col md:flex-row gap-4 items-center justify-between bg-navy/30 p-4 rounded-2xl border border-white/5">
            <div className="relative w-full md:w-96">
              <input 
                type="text" 
                placeholder="Search... | بحث..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-sm focus:border-gold outline-none transition-all"
              />
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 md:pb-0">
              {['all', 'published', 'draft', 'admin', 'editor', 'viewer'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${
                    filterCategory === cat ? 'bg-gold text-navy' : 'bg-white/5 text-zinc-500 hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-serif italic text-white">Media Assets | أصول الوسائط</h3>
              <div className="flex gap-4">
                <input type="file" id="direct-media-upload" className="hidden" onChange={handleDirectMediaUpload} accept="image/*,video/*" />
                <label htmlFor="direct-media-upload" className="flex items-center gap-2 bg-gold text-navy px-6 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-white transition-all cursor-pointer shadow-lg shadow-gold/20">
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  Upload New | رفع جديد
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {/* Direct Uploads */}
              {mediaAssets.map((asset, i) => (
                <motion.div 
                  key={asset.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className="group relative aspect-square bg-navy/30 rounded-2xl overflow-hidden border border-white/5 hover:border-gold/50 transition-all cursor-pointer"
                  onClick={() => {
                    navigator.clipboard.writeText(asset.url);
                    toast.success('URL copied to clipboard!');
                  }}
                >
                  {asset.type?.startsWith('image/') ? (
                    <img src={asset.url} className="w-full h-full object-cover transition-transform group-hover:scale-110" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-navy/50">
                      <ImageIcon size={32} className="text-gold" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gold mb-1 truncate w-full">{asset.name}</span>
                    <div className="flex gap-2 mt-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirm({ collection: 'media', id: asset.id, title: asset.name });
                        }}
                        className="p-2 bg-red-500/20 rounded-lg hover:bg-red-500 transition-colors"
                      >
                        <Trash2 size={12} className="text-white" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Aggregated Images (Legacy/Auto-tracked) */}
              {[
                ...(heroContent?.image ? [{ url: heroContent.image, type: 'Hero' }] : []),
                ...(aboutContent?.image ? [{ url: aboutContent.image, type: 'About' }] : []),
                ...(siteSettings?.logo ? [{ url: siteSettings.logo, type: 'Logo' }] : []),
                ...(siteSettings?.favicon ? [{ url: siteSettings.favicon, type: 'Favicon' }] : []),
                ...projects.flatMap(p => [
                  ...(p.image ? [{ url: p.image, type: 'Project Main' }] : []),
                  ...(p.gallery ? p.gallery.map(img => ({ url: img, type: 'Project Gallery' })) : [])
                ]),
                ...services.map(s => ({ url: s.image, type: 'Service' })),
                ...partners.map(p => ({ url: p.logo, type: 'Partner' })),
                ...testimonials.map(t => ({ url: t.avatar, type: 'Testimonial' })),
                ...articles.map(a => ({ url: a.image, type: 'Article' })),
                ...products.map(p => ({ url: p.image, type: 'Product' })),
                ...pages.map(p => ({ url: p.image, type: 'Page' }))
              ].filter(img => img.url && !mediaAssets.some(a => a.url === img.url)).map((img, i) => (
                <motion.div 
                  key={`agg-${i}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (mediaAssets.length + i) * 0.02 }}
                  className="group relative aspect-square bg-navy/30 rounded-2xl overflow-hidden border border-white/5 hover:border-gold/50 transition-all cursor-pointer"
                  onClick={() => {
                    navigator.clipboard.writeText(img.url);
                    toast.success('URL copied to clipboard!');
                  }}
                >
                  <img src={img.url} className="w-full h-full object-cover transition-transform group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gold mb-1">{img.type}</span>
                    <span className="text-[8px] text-white/70 break-all line-clamp-2">{img.url}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'theme' && (
          <div className="max-w-4xl">
            <form onSubmit={(e) => handleSaveContent('settings', 'theme', e)} className="space-y-8 bg-navy/30 p-10 rounded-3xl border border-white/5">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Primary Color (Gold)</label>
                  <div className="flex gap-4">
                    <input type="color" name="primaryColor" defaultValue={themeSettings?.primaryColor || '#D4AF37'} className="w-12 h-12 bg-transparent border-none outline-none cursor-pointer" />
                    <input name="primaryColor" defaultValue={themeSettings?.primaryColor || '#D4AF37'} className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Secondary Color (Navy)</label>
                  <div className="flex gap-4">
                    <input type="color" name="secondaryColor" defaultValue={themeSettings?.secondaryColor || '#000121'} className="w-12 h-12 bg-transparent border-none outline-none cursor-pointer" />
                    <input name="secondaryColor" defaultValue={themeSettings?.secondaryColor || '#000121'} className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Heading Font</label>
                  <select name="headingFont" defaultValue={themeSettings?.headingFont || 'serif'} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all appearance-none">
                    <option value="serif">Serif (Elegant)</option>
                    <option value="sans">Sans-Serif (Modern)</option>
                    <option value="mono">Monospace (Technical)</option>
                  </select>
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Body Font</label>
                  <select name="bodyFont" defaultValue={themeSettings?.bodyFont || 'sans'} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all appearance-none">
                    <option value="sans">Sans-Serif (Modern)</option>
                    <option value="serif">Serif (Classic)</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSaving}
                className="w-full bg-gold text-navy py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-all flex items-center justify-center gap-2"
              >
                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                Save Theme Settings | حفظ إعدادات المظهر
              </button>
            </form>
          </div>
        )}

        {activeTab === 'hero' && (
          <div className="max-w-4xl">
            <form onSubmit={(e) => handleSaveContent('content', 'hero', e)} className="space-y-8 bg-navy/30 p-10 rounded-3xl border border-white/5">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Hero Badge (EN)</label>
                  <input name="badge" defaultValue={heroContent?.badge} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">شارة الهيرو (AR)</label>
                  <input name="badgeAr" defaultValue={heroContent?.badgeAr} dir="rtl" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all text-right" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Hero Title (EN)</label>
                  <textarea name="title" defaultValue={heroContent?.title} rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">عنوان الهيرو (AR)</label>
                  <textarea name="titleAr" defaultValue={heroContent?.titleAr} rows={3} dir="rtl" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all text-right" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Hero Subtitle (EN)</label>
                  <textarea name="subtitle" defaultValue={heroContent?.subtitle} rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">العنوان الفرعي (AR)</label>
                  <textarea name="subtitleAr" defaultValue={heroContent?.subtitleAr} rows={3} dir="rtl" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all text-right" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Quote (EN)</label>
                  <input name="quote" defaultValue={heroContent?.quote} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">اقتباس (AR)</label>
                  <input name="quoteAr" defaultValue={heroContent?.quoteAr} dir="rtl" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all text-right" />
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Hero Image</label>
                <div className="flex items-center gap-6">
                  {heroContent?.image && <img src={heroContent.image} className="w-32 h-40 object-cover rounded-xl border border-white/10" />}
                  <div className="flex-1">
                    <input type="file" name="imageFile" accept="image/*" className="hidden" id="hero-image-upload" />
                    <label htmlFor="hero-image-upload" className="flex items-center justify-center gap-2 w-full border-2 border-dashed border-white/10 rounded-2xl p-8 hover:border-gold/50 cursor-pointer transition-all group">
                      <Upload className="text-zinc-500 group-hover:text-gold" />
                      <span className="text-sm text-zinc-400 group-hover:text-white">Click to upload new image</span>
                    </label>
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSaving}
                className="w-full bg-gold text-navy py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-all flex items-center justify-center gap-2"
              >
                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                Save Hero Content | حفظ محتوى الهيرو
              </button>
            </form>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="max-w-4xl">
            <form onSubmit={(e) => handleSaveContent('content', 'about', e)} className="space-y-8 bg-navy/30 p-10 rounded-3xl border border-white/5">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">About Title (EN)</label>
                  <input name="title" defaultValue={aboutContent?.title} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">عنوان "من أنا" (AR)</label>
                  <input name="titleAr" defaultValue={aboutContent?.titleAr} dir="rtl" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all text-right" />
                </div>
                <div className="space-y-4 md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Experience Years</label>
                  <input type="number" name="experienceYears" defaultValue={aboutContent?.experienceYears} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">About Description (EN)</label>
                  <textarea name="description" defaultValue={aboutContent?.description} rows={6} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">وصف "من أنا" (AR)</label>
                  <textarea name="descriptionAr" defaultValue={aboutContent?.descriptionAr} rows={6} dir="rtl" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all text-right" />
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">About Image</label>
                <div className="flex items-center gap-6">
                  {aboutContent?.image && <img src={aboutContent.image} className="w-32 h-40 object-cover rounded-xl border border-white/10" />}
                  <div className="flex-1">
                    <input type="file" name="imageFile" accept="image/*" className="hidden" id="about-image-upload" />
                    <label htmlFor="about-image-upload" className="flex items-center justify-center gap-2 w-full border-2 border-dashed border-white/10 rounded-2xl p-8 hover:border-gold/50 cursor-pointer transition-all group">
                      <Upload className="text-zinc-500 group-hover:text-gold" />
                      <span className="text-sm text-zinc-400 group-hover:text-white">Click to upload new image</span>
                    </label>
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSaving}
                className="w-full bg-gold text-navy py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-all flex items-center justify-center gap-2"
              >
                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                Save About Content | حفظ محتوى من أنا
              </button>
            </form>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-4xl">
            <form onSubmit={(e) => handleSaveContent('settings', 'global', e)} className="space-y-8 bg-navy/30 p-10 rounded-3xl border border-white/5">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Site Name</label>
                  <input name="siteName" defaultValue={siteSettings?.siteName} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
                <div className="space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">WhatsApp Number</label>
                  <input name="whatsapp" defaultValue={siteSettings?.whatsapp} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
                <div className="space-y-4 md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Contact Email</label>
                  <input name="email" defaultValue={siteSettings?.email} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-gold outline-none transition-all" />
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Logo</label>
                <div className="flex items-center gap-6">
                  {siteSettings?.logo && <img src={siteSettings.logo} className="h-12 object-contain rounded-xl border border-white/10 p-2 bg-white/5" />}
                  <div className="flex-1">
                    <input type="file" name="logoFile" accept="image/*" className="hidden" id="logo-upload" />
                    <label htmlFor="logo-upload" className="flex items-center justify-center gap-2 w-full border-2 border-dashed border-white/10 rounded-2xl p-8 hover:border-gold/50 cursor-pointer transition-all group">
                      <Upload className="text-zinc-500 group-hover:text-gold" />
                      <span className="text-sm text-zinc-400 group-hover:text-white">Click to upload new logo</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Favicon</label>
                <div className="flex items-center gap-6">
                  {siteSettings?.favicon && <img src={siteSettings.favicon} className="w-12 h-12 object-contain rounded-xl border border-white/10 p-2 bg-white/5" />}
                  <div className="flex-1">
                    <input type="file" name="faviconFile" accept="image/*" className="hidden" id="favicon-upload" />
                    <label htmlFor="favicon-upload" className="flex items-center justify-center gap-2 w-full border-2 border-dashed border-white/10 rounded-2xl p-8 hover:border-gold/50 cursor-pointer transition-all group">
                      <Upload className="text-zinc-500 group-hover:text-gold" />
                      <span className="text-sm text-zinc-400 group-hover:text-white">Click to upload new favicon</span>
                    </label>
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSaving}
                className="w-full bg-gold text-navy py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-all flex items-center justify-center gap-2"
              >
                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                Save Settings | حفظ الإعدادات
              </button>
            </form>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-12">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Projects', labelAr: 'المشاريع', value: projects.length, icon: Briefcase, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                { label: 'Services', labelAr: 'الخدمات', value: services.length, icon: Palette, color: 'text-gold', bg: 'bg-gold/10' },
                { label: 'Messages', labelAr: 'الرسائل', value: messages.length, icon: Mail, color: 'text-red-400', bg: 'bg-red-400/10' },
                { label: 'Partners', labelAr: 'الشركاء', value: partners.length, icon: Building2, color: 'text-green-400', bg: 'bg-green-400/10' },
              ].map((stat, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-navy/40 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-gold/30 transition-all"
                >
                  <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-5 group-hover:opacity-10 transition-opacity ${stat.bg}`} />
                  <div className="flex justify-between items-start mb-6">
                    <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} shadow-lg`}>
                      <stat.icon size={24} />
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{stat.labelAr}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</h3>
                    <p className="text-4xl font-bold text-white tracking-tight">{stat.value}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="bg-navy/40 border border-white/5 p-8 rounded-3xl">
              <h3 className="text-xl font-serif italic text-white mb-8">Quick Actions | إجراءات سريعة</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Add Project', labelAr: 'إضافة مشروع', icon: Plus, tab: 'projects', modal: 'project' },
                  { label: 'Add Service', labelAr: 'إضافة خدمة', icon: Palette, tab: 'services', modal: 'service' },
                  { label: 'Upload Media', labelAr: 'رفع وسائط', icon: Upload, tab: 'media' },
                  { label: 'Edit Hero', labelAr: 'تعديل الهيرو', icon: Edit2, tab: 'hero' },
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setActiveTab(action.tab as any);
                      if (action.modal) openModal(action.modal as any);
                    }}
                    className="flex flex-col items-center justify-center gap-3 p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-gold/50 hover:bg-white/10 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-gold group-hover:scale-110 transition-transform">
                      <action.icon size={24} />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-bold text-white">{action.label}</p>
                      <p className="text-[10px] text-zinc-500">{action.labelAr}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-navy/40 border border-white/5 p-8 rounded-3xl">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-serif italic text-white flex items-center gap-2">
                    <BarChart3 size={20} className="text-gold" />
                    Website Traffic | حركة الموقع
                  </h3>
                  <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs text-zinc-400 outline-none">
                    <option>Last 7 Days</option>
                    <option>Last 30 Days</option>
                  </select>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={statsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                      <XAxis dataKey="name" stroke="#ffffff30" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#ffffff30" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#000121', border: '1px solid #ffffff10', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                        itemStyle={{ color: '#D4AF37' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="views" 
                        stroke="#D4AF37" 
                        strokeWidth={4} 
                        dot={{ r: 6, fill: '#D4AF37', strokeWidth: 2, stroke: '#000121' }} 
                        activeDot={{ r: 8, strokeWidth: 0 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-navy/40 border border-white/5 p-8 rounded-3xl h-full">
                  <h3 className="text-xl font-serif italic text-white mb-6">Recent Activity | النشاط الأخير</h3>
                  <div className="space-y-6">
                    {messages.slice(0, 5).map((msg, i) => (
                      <div key={i} className="flex gap-4 items-start">
                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                          <Mail size={16} className="text-gold" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">{msg.name}</p>
                          <p className="text-xs text-zinc-500 line-clamp-1">{msg.message}</p>
                          <span className="text-[10px] text-zinc-600 uppercase tracking-widest mt-1 block">
                            {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleDateString() : 'Just now'}
                          </span>
                        </div>
                      </div>
                    ))}
                    {messages.length === 0 && (
                      <p className="text-center text-zinc-500 py-10 italic">No recent messages</p>
                    )}
                  </div>
                  <button 
                    onClick={() => setActiveTab('messages')}
                    className="w-full mt-8 py-3 rounded-xl border border-white/10 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:bg-white/5 transition-all"
                  >
                    View All Messages | عرض الكل
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects
              .filter(p => 
                (p.title.toLowerCase().includes(searchTerm.toLowerCase()) || p.category.toLowerCase().includes(searchTerm.toLowerCase())) &&
                (filterCategory === 'all' || p.category.toLowerCase() === filterCategory.toLowerCase())
              )
              .map((project) => (
              <div key={project.id} className="bg-navy/50 border border-white/5 rounded-2xl overflow-hidden group">
                <div className="aspect-video relative">
                  <img src={project.image} alt={project.title} className="w-full h-full object-cover opacity-50" />
                  <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => openModal('project', project)}
                      className="p-3 bg-white text-navy rounded-full hover:bg-gold transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => setDeleteConfirm({ collection: 'projects', id: project.id, title: project.title })}
                      className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-bold mb-1">{project.title}</h3>
                  <p className="text-zinc-500 text-xs uppercase tracking-widest">{project.category}</p>
                  <p className="text-zinc-600 text-[10px] mt-2 line-clamp-1">{project.titleAr}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'services' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services
              .filter(s => s.title.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((service, idx) => (
              <div key={idx} className="bg-navy/50 border border-white/5 rounded-2xl p-6 flex justify-between items-center group">
                <div className="flex items-center gap-4">
                  {service.image && (
                    <img src={service.image} alt={service.title} className="w-12 h-12 rounded-xl object-cover border border-white/10" />
                  )}
                  <div>
                    <h3 className="font-bold mb-1">{service.title}</h3>
                    <p className="text-zinc-500 text-xs line-clamp-1">{service.description}</p>
                    <div className="flex gap-4 mt-1">
                      {service.priceUsd && <p className="text-gold text-[10px] font-bold">USD: {service.priceUsd}</p>}
                      {service.priceEgp && <p className="text-gold text-[10px] font-bold">EGP: {service.priceEgp}</p>}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => openModal('service', service)}
                    className="p-2 text-zinc-400 hover:text-gold transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => setDeleteConfirm({ collection: 'services', id: service.id || service.title.toLowerCase().replace(/\s+/g, '-'), title: service.title })}
                    className="p-2 text-zinc-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'testimonials' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="bg-navy/50 border border-white/5 rounded-2xl p-6 flex justify-between items-center group">
                <div className="flex items-center gap-4">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-12 h-12 rounded-full object-cover border border-white/10" />
                  <div>
                    <h3 className="font-bold mb-1">{testimonial.name}</h3>
                    <p className="text-zinc-500 text-xs">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openModal('testimonial', testimonial)} className="p-2 text-zinc-400 hover:text-gold transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => setDeleteConfirm({ collection: 'testimonials', id: testimonial.id!, title: testimonial.name })} className="p-2 text-zinc-400 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'partners' && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {partners
              .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((partner) => (
              <div key={partner.id} className="bg-navy/50 border border-white/5 rounded-2xl p-6 flex flex-col items-center group relative">
                <img src={partner.logo} alt={partner.name} className="w-full aspect-square object-contain opacity-50 group-hover:opacity-100 transition-opacity" />
                <p className="text-[10px] text-zinc-500 mt-2 uppercase tracking-widest">{partner.name}</p>
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openModal('partner', partner)} className="p-1 bg-white/10 rounded hover:bg-gold hover:text-navy transition-all">
                    <Edit2 size={12} />
                  </button>
                  <button onClick={() => setDeleteConfirm({ collection: 'partners', id: partner.id, title: partner.name })} className="p-1 bg-white/10 rounded hover:bg-red-500 transition-all">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'articles' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles
              .filter(a => 
                (a.title.toLowerCase().includes(searchTerm.toLowerCase()) || a.category?.toLowerCase().includes(searchTerm.toLowerCase())) &&
                (filterCategory === 'all' || a.status === filterCategory)
              )
              .map((article) => (
              <div key={article.id} className="bg-navy/50 border border-white/5 rounded-2xl overflow-hidden group flex flex-col">
                <div className="aspect-video relative">
                  <img src={article.image} alt={article.title} className="w-full h-full object-cover opacity-50" />
                  <div className="absolute top-4 left-4 px-3 py-1 bg-navy/80 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-widest text-gold border border-gold/20">
                    {article.status}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal('article', article)} className="p-3 bg-white text-navy rounded-full hover:bg-gold transition-colors">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => setDeleteConfirm({ collection: 'articles', id: article.id, title: article.title })} className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-bold mb-1 line-clamp-2">{article.title}</h3>
                  <p className="text-zinc-500 text-xs uppercase tracking-widest mb-4">{article.category}</p>
                  <p className="text-zinc-400 text-xs line-clamp-3 mb-6 flex-1">{article.content}</p>
                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <span className="text-[10px] text-zinc-600 uppercase tracking-widest">
                      {new Date(article.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products
              .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((product) => (
              <div key={product.id} className="bg-navy/50 border border-white/5 rounded-2xl overflow-hidden group">
                <div className="aspect-square relative">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover opacity-50" />
                  <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal('product', product)} className="p-3 bg-white text-navy rounded-full hover:bg-gold transition-colors">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => setDeleteConfirm({ collection: 'products', id: product.id, title: product.name })} className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-bold mb-1">{product.name}</h3>
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-gold font-bold">${product.price}</p>
                    <p className="text-zinc-500 text-[10px] uppercase tracking-widest">Stock: {product.stock}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="grid grid-cols-1 gap-4">
            {users
              .filter(u => 
                (u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase())) &&
                (filterCategory === 'all' || u.role === filterCategory)
              )
              .map((user) => (
              <div key={user.uid} className="bg-navy/50 border border-white/5 rounded-2xl p-6 flex justify-between items-center group">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-gold font-bold text-xl">
                    {user.displayName?.charAt(0) || user.email.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{user.displayName || 'Unnamed User'}</h3>
                    <p className="text-zinc-500 text-xs">{user.email}</p>
                    <div className="flex gap-4 mt-1">
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                        user.role === 'admin' ? 'bg-red-500/10 text-red-400' : 
                        user.role === 'editor' ? 'bg-blue-500/10 text-blue-400' : 'bg-zinc-500/10 text-zinc-400'
                      }`}>
                        {user.role}
                      </span>
                      <span className="text-[10px] text-zinc-600 uppercase tracking-widest">
                        Joined: {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openModal('user', user)} className="p-2 text-zinc-400 hover:text-gold transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => setDeleteConfirm({ collection: 'users', id: user.uid, title: user.displayName || user.email })} className="p-2 text-zinc-400 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'pages' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pages
              .filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((page) => (
              <div key={page.id} className="bg-navy/50 border border-white/5 rounded-2xl overflow-hidden group flex flex-col">
                <div className="aspect-video relative">
                  <img src={page.image} alt={page.title} className="w-full h-full object-cover opacity-50" />
                  <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal('page', page)} className="p-3 bg-white text-navy rounded-full hover:bg-gold transition-colors">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => setDeleteConfirm({ collection: 'pages', id: page.id, title: page.title })} className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-bold mb-1">{page.title}</h3>
                  <p className="text-zinc-500 text-[10px] uppercase tracking-widest">Slug: /{page.slug}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories
              .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((category) => (
              <div key={category.id} className="bg-navy/50 border border-white/5 rounded-2xl p-6 flex justify-between items-center group">
                <div>
                  <h3 className="font-bold text-white">{category.name}</h3>
                  <p className="text-zinc-500 text-[10px] uppercase tracking-widest">{category.type}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openModal('category', category)} className="p-2 text-zinc-400 hover:text-gold transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => setDeleteConfirm({ collection: 'categories', id: category.id, title: category.name })} className="p-2 text-zinc-400 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="space-y-6">
            {messages.length > 0 ? messages.map((msg) => (
              <div key={msg.id} className={`bg-navy/50 border ${msg.status === 'unread' ? 'border-gold/30' : 'border-white/5'} p-6 rounded-2xl relative group`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-white">{msg.subject}</h3>
                    <p className="text-zinc-500 text-sm">{msg.name} ({msg.email})</p>
                  </div>
                  <div className="flex gap-2">
                    {msg.status === 'unread' && (
                      <button 
                        onClick={async () => {
                          await setDoc(doc(db, 'messages', msg.id), { status: 'read' }, { merge: true });
                        }}
                        className="p-2 text-zinc-400 hover:text-gold transition-colors"
                        title="Mark as read"
                      >
                        <CheckCircle2 size={18} />
                      </button>
                    )}
                    <button 
                      onClick={() => handleDelete('messages', msg.id)}
                      className="p-2 text-zinc-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                <p className="text-zinc-600 text-[10px] mt-4 uppercase tracking-widest">
                  {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleString() : 'Just now'}
                </p>
              </div>
            )) : (
              <div className="text-center py-24 bg-navy/30 rounded-3xl border border-dashed border-white/10">
                <Mail className="text-zinc-700 mx-auto mb-4" size={48} />
                <p className="text-zinc-500">No messages yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'links' && (
          <div className="max-w-2xl space-y-6">
            <div className="p-6 bg-gold/5 border border-gold/10 rounded-2xl mb-8">
              <p className="text-sm text-gold font-medium">
                Enter your social media links below. These will appear in the header, contact section, and footer.
                <br />
                <span dir="rtl" className="block mt-1">أدخل روابط التواصل الاجتماعي الخاصة بك أدناه. ستظهر في الهيدر، قسم الاتصال، والفوتر.</span>
              </p>
            </div>
            {SOCIAL_PLATFORMS.map((platform) => {
              const existingLink = links.find(l => l.label.toLowerCase() === platform.id);
              return (
                <div key={platform.id} className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <platform.icon size={14} />
                    {platform.label}
                  </label>
                  <div className="flex gap-4">
                    <input 
                      type="text" 
                      id={`link-${platform.id}`}
                      defaultValue={existingLink?.value || ''}
                      placeholder={`https://${platform.id}.com/yourprofile`}
                      className="flex-1 bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" 
                    />
                    <button 
                      onClick={() => {
                        const input = document.getElementById(`link-${platform.id}`) as HTMLInputElement;
                        handleSaveLink(platform.label, input.value);
                      }}
                      className="bg-white/5 hover:bg-gold hover:text-navy p-3 rounded-xl transition-all flex items-center gap-2"
                    >
                      <Save size={18} />
                      <span className="text-xs font-bold uppercase">Save</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-navy/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#000121] border border-white/10 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="p-8 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-2xl font-serif italic">
                {editingItem ? 'Edit' : 'Add New'} {modalType?.charAt(0).toUpperCase()}{modalType?.slice(1)}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white transition-colors">
                <CloseIcon size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSaveItem} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Upload Progress Indicators */}
              {Object.keys(uploadProgress).length > 0 && (
                <div className="p-4 bg-gold/5 border border-gold/10 rounded-2xl space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gold flex items-center gap-2">
                    <Loader2 size={12} className="animate-spin" /> Uploading Assets... | جاري رفع الملفات...
                  </p>
                  {Object.entries(uploadProgress).map(([label, progress]) => (
                    <div key={label} className="space-y-1">
                      <div className="flex justify-between text-[10px] text-zinc-400">
                        <span>{label}</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          className="h-full bg-gold"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Common Fields: Title & Title Arabic */}
              {(modalType === 'project' || modalType === 'service' || modalType === 'testimonial' || modalType === 'partner' || modalType === 'article' || modalType === 'product' || modalType === 'page') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                      {modalType === 'product' ? 'Product Name (EN)' : 'Title / Name (EN)'}
                    </label>
                    <input 
                      name={modalType === 'testimonial' || modalType === 'partner' ? 'name' : modalType === 'product' ? 'name' : 'title'} 
                      defaultValue={editingItem?.title || editingItem?.name} 
                      required 
                      className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" 
                    />
                  </div>
                  {modalType !== 'partner' && modalType !== 'product' && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 text-right block">الاسم / العنوان (AR)</label>
                      <input 
                        name={modalType === 'testimonial' ? 'nameAr' : 'titleAr'} 
                        defaultValue={editingItem?.titleAr || editingItem?.nameAr} 
                        dir="rtl"
                        className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white text-right" 
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Page Specific Fields */}
              {modalType === 'page' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Slug</label>
                    <input name="slug" defaultValue={editingItem?.slug} required className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                </div>
              )}

              {/* Category Specific Fields */}
              {modalType === 'category' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Name (EN)</label>
                    <input name="name" defaultValue={editingItem?.name} required className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 text-right block">الاسم (AR)</label>
                    <input name="nameAr" defaultValue={editingItem?.nameAr} dir="rtl" className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white text-right" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Type</label>
                    <select name="type" defaultValue={editingItem?.type || 'project'} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white">
                      <option value="project">Project | مشروع</option>
                      <option value="service">Service | خدمة</option>
                      <option value="article">Article | مقال</option>
                      <option value="product">Product | منتج</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Article Specific Fields */}
              {modalType === 'article' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Category (EN)</label>
                    <input name="category" defaultValue={editingItem?.category} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Status</label>
                    <select name="status" defaultValue={editingItem?.status || 'draft'} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white">
                      <option value="draft">Draft | مسودة</option>
                      <option value="published">Published | منشور</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Product Specific Fields */}
              {modalType === 'product' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Price (USD)</label>
                    <input type="number" name="price" defaultValue={editingItem?.price} required className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Stock</label>
                    <input type="number" name="stock" defaultValue={editingItem?.stock} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                </div>
              )}

              {/* User Specific Fields */}
              {modalType === 'user' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Display Name</label>
                    <input name="displayName" defaultValue={editingItem?.displayName} required className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Role</label>
                    <select name="role" defaultValue={editingItem?.role || 'viewer'} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white">
                      <option value="admin">Admin | مدير</option>
                      <option value="editor">Editor | محرر</option>
                      <option value="viewer">Viewer | مشاهد</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Email</label>
                    <input name="email" defaultValue={editingItem?.email} required className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">UID</label>
                    <input name="uid" defaultValue={editingItem?.uid} required readOnly={!!editingItem} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white opacity-50" />
                  </div>
                </div>
              )}

              {/* Category & Category Arabic for Projects */}
              {modalType === 'project' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Category (EN)</label>
                    <input name="category" defaultValue={editingItem?.category} required className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 text-right block">التصنيف (AR)</label>
                    <input name="categoryAr" defaultValue={editingItem?.categoryAr} dir="rtl" className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white text-right" />
                  </div>
                </div>
              )}

              {/* Role & Role Arabic for Testimonials */}
              {modalType === 'testimonial' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Role (EN)</label>
                    <input name="role" defaultValue={editingItem?.role} required className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 text-right block">الوظيفة (AR)</label>
                    <input name="roleAr" defaultValue={editingItem?.roleAr} dir="rtl" className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white text-right" />
                  </div>
                </div>
              )}

              {/* Pricing for Services */}
              {modalType === 'service' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Price (USD)</label>
                    <input name="priceUsd" defaultValue={editingItem?.priceUsd} placeholder="e.g. 50" className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Price (EGP)</label>
                    <input name="priceEgp" defaultValue={editingItem?.priceEgp} placeholder="e.g. 2500" className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                  </div>
                </div>
              )}

              {/* Image Upload / URL */}
              {(modalType !== 'user' && modalType !== 'category') && (
                <div className="space-y-4 p-6 bg-white/5 rounded-2xl border border-white/10 group-hover:border-gold/50 transition-colors">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <Upload size={14} /> 
                    {modalType === 'partner' ? 'Logo' : modalType === 'testimonial' ? 'Avatar' : 'Main Image'}
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative group/upload">
                      <div className="absolute inset-0 border-2 border-dashed border-white/10 rounded-xl group-hover/upload:border-gold/50 transition-colors pointer-events-none flex flex-col items-center justify-center gap-2">
                        <Upload size={20} className="text-zinc-500 group-hover/upload:text-gold transition-colors" />
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Drag & Drop or Click</p>
                      </div>
                      <input 
                        type="file" 
                        name={modalType === 'partner' ? 'logoFile' : modalType === 'testimonial' ? 'avatarFile' : 'imageFile'} 
                        accept="image/*"
                        className="w-full h-32 opacity-0 cursor-pointer relative z-10"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            toast.success(`File selected: ${file.name}`);
                          }
                        }}
                      />
                    </div>
                    <div className="space-y-2 flex flex-col justify-center">
                      <p className="text-[10px] text-zinc-500 uppercase font-bold">Or use external URL / Media Library</p>
                      <div className="flex gap-2">
                        <input 
                          name={modalType === 'partner' ? 'logo' : modalType === 'testimonial' ? 'avatar' : 'image'} 
                          id={`url-input-${modalType}`}
                          defaultValue={editingItem?.image || editingItem?.avatar || editingItem?.logo} 
                          placeholder="https://example.com/image.jpg"
                          className="flex-1 bg-navy/30 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold transition-colors text-white" 
                        />
                        <button 
                          type="button"
                          onClick={() => {
                            setMediaPickerTarget(modalType === 'partner' ? 'logo' : modalType === 'testimonial' ? 'avatar' : 'image');
                            setIsMediaPickerOpen(true);
                          }}
                          className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-gold hover:text-navy transition-all"
                          title="Pick from Media Library"
                        >
                          <ImageIcon size={16} />
                        </button>
                      </div>
                      <p className="text-[8px] text-zinc-600 italic">Recommended for large files or external hosting.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Description & Description Arabic */}
              {(modalType === 'project' || modalType === 'service' || modalType === 'testimonial' || modalType === 'article' || modalType === 'product' || modalType === 'page') && (
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                      {modalType === 'article' ? 'Article Content (EN)' : modalType === 'product' ? 'Product Description (EN)' : modalType === 'page' ? 'Page Content (EN)' : 'Description / Content (EN)'}
                    </label>
                    <textarea 
                      name={modalType === 'testimonial' ? 'content' : modalType === 'article' ? 'content' : modalType === 'page' ? 'content' : 'description'} 
                      defaultValue={editingItem?.description || editingItem?.content} 
                      required 
                      rows={modalType === 'article' || modalType === 'page' ? 10 : 3}
                      className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white resize-none" 
                    />
                  </div>
                  {modalType !== 'product' && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 text-right block">الوصف / المحتوى (AR)</label>
                      <textarea 
                        name={modalType === 'testimonial' ? 'contentAr' : modalType === 'article' ? 'contentAr' : modalType === 'page' ? 'contentAr' : 'descriptionAr'} 
                        defaultValue={editingItem?.descriptionAr || editingItem?.contentAr} 
                        dir="rtl"
                        rows={modalType === 'article' || modalType === 'page' ? 10 : 3}
                        className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white text-right resize-none" 
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Project Specific Fields: Gallery, Colors, Fonts */}
              {modalType === 'project' && (
                <div className="space-y-6">
                  <div className="space-y-4 p-6 bg-white/5 rounded-2xl border border-white/10">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                      <ImageIcon size={14} /> Gallery Images | معرض الصور
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="relative group/upload">
                        <div className="absolute inset-0 border-2 border-dashed border-white/10 rounded-xl group-hover/upload:border-gold/50 transition-colors pointer-events-none flex flex-col items-center justify-center gap-2">
                          <Upload size={20} className="text-zinc-500 group-hover/upload:text-gold transition-colors" />
                          <p className="text-[10px] text-zinc-500 uppercase font-bold">Upload Multiple Files</p>
                        </div>
                        <input 
                          type="file" 
                          name="galleryFiles" 
                          multiple
                          accept="image/*"
                          className="w-full h-32 opacity-0 cursor-pointer relative z-10"
                        />
                      </div>
                      <div className="space-y-2 flex flex-col justify-center">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Or comma-separated URLs</p>
                        <input 
                          name="galleryUrls" 
                          defaultValue={editingItem?.gallery?.join(', ')} 
                          placeholder="url1, url2, url3"
                          className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold transition-colors text-white" 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Colors (Comma separated)</label>
                      <input 
                        name="colors" 
                        defaultValue={editingItem?.colors?.join(', ')} 
                        placeholder="#000000, #FFFFFF"
                        className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Fonts (Comma separated)</label>
                      <input 
                        name="fonts" 
                        defaultValue={editingItem?.fonts?.join(', ')} 
                        placeholder="Inter, Playfair Display"
                        className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" 
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Project Specific Fields: Challenge & Solution */}
              {modalType === 'project' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Challenge (EN)</label>
                        <textarea name="challenge" defaultValue={editingItem?.challenge} rows={2} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold transition-colors text-white resize-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 text-right block">التحدي (AR)</label>
                        <textarea name="challengeAr" defaultValue={editingItem?.challengeAr} dir="rtl" rows={2} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold transition-colors text-white text-right resize-none" />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Solution (EN)</label>
                        <textarea name="solution" defaultValue={editingItem?.solution} rows={2} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold transition-colors text-white resize-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 text-right block">الحل (AR)</label>
                        <textarea name="solutionAr" defaultValue={editingItem?.solutionAr} dir="rtl" rows={2} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold transition-colors text-white text-right resize-none" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 p-6 bg-white/5 rounded-2xl border border-white/5">
                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                      <ImageIcon size={14} /> Gallery
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="relative group/upload">
                        <div className="absolute inset-0 border-2 border-dashed border-white/10 rounded-xl group-hover/upload:border-gold/50 transition-colors pointer-events-none flex flex-col items-center justify-center gap-2">
                          <ImageIcon size={20} className="text-zinc-500 group-hover/upload:text-gold transition-colors" />
                          <p className="text-[10px] text-zinc-500 uppercase font-bold text-center px-4">Drag & Drop Gallery Images</p>
                        </div>
                        <input 
                          type="file" 
                          name="galleryFiles" 
                          multiple 
                          accept="image/*"
                          className="w-full h-32 opacity-0 cursor-pointer relative z-10"
                          onChange={(e) => {
                            const files = e.target.files;
                            if (files && files.length > 0) {
                              toast.success(`${files.length} files selected`);
                            }
                          }}
                        />
                      </div>
                      <div className="space-y-2 flex flex-col justify-center">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold">Or use comma-separated URLs</p>
                        <input 
                          name="galleryUrls" 
                          defaultValue={editingItem?.gallery?.join(', ')} 
                          placeholder="url1, url2, url3"
                          className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold transition-colors text-white" 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Colors (comma separated)</label>
                      <input name="colors" defaultValue={editingItem?.colors?.join(', ')} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Fonts (comma separated)</label>
                      <input name="fonts" defaultValue={editingItem?.fonts?.join(', ')} className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white" />
                    </div>
                  </div>
                </>
              )}

              {modalType === 'service' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Icon Name (Lucide)</label>
                  <select 
                    name="icon" 
                    defaultValue={editingItem?.icon || 'Palette'} 
                    className="w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white"
                  >
                    <option value="PenTool">PenTool</option>
                    <option value="Palette">Palette</option>
                    <option value="Share2">Share2</option>
                    <option value="Printer">Printer</option>
                    <option value="Briefcase">Briefcase</option>
                    <option value="Globe">Globe</option>
                  </select>
                </div>
              )}

              <div className="pt-6 flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-6 py-4 rounded-xl font-bold uppercase tracking-widest text-[10px] border border-white/10 hover:bg-white/5 transition-all"
                >
                  Cancel | إلغاء
                </button>
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="flex-1 bg-gold text-navy px-6 py-4 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-white transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Saving... | جاري الحفظ...
                    </>
                  ) : (
                    <>
                      <Save size={14} />
                      Save Changes | حفظ التغييرات
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
