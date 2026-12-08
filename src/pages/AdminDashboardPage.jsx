import React, { useEffect, useState } from 'react';
import { useBookStore } from '../store/useBookStore';
import { useAuthStore } from '../store/useAuthStore';
import { useSiteContentStore } from '../store/useSiteContentStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  BookPlus,
  FileText,
  CheckCircle2,
  Trash2,
  Plus,
  Layers,
  ShieldAlert,
  UploadCloud,
  LayoutTemplate,
  Save,
  RotateCcw,
  Lock,
  LogOut,
} from 'lucide-react';
import { useToastStore } from '../store/useToastStore';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = import.meta.env.PROD
  ? `${import.meta.env.BASE_URL}pdf.worker.min.mjs`
  : pdfWorker;

const PAGE_SECTIONS = [
  { id: 'home', label: 'Home Page' },
  { id: 'about', label: 'About Page' },
  { id: 'contact', label: 'Contact Page' },
  { id: 'library', label: 'Library Page' },
  { id: 'exam', label: 'Exam Page' },
  { id: 'login', label: 'Login Page' },
  { id: 'site', label: 'Header & Footer' },
];

function AdminLoginScreen() {
  const { adminLogin } = useAuthStore();
  const { addToast } = useToastStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = adminLogin(email, password);
    if (result.success) {
      addToast('Signed in to Admin Dashboard.', 'success');
    } else {
      setError(result.error || 'Invalid credentials.');
    }
  };

  return (
    <div className="max-w-md w-full mx-auto my-auto py-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="bg-white border border-brand-border p-8 rounded-2xl shadow-lg text-center">
        <img
          src="/logo.jpeg"
          alt="Admin Logo"
          className="w-16 h-16 object-cover rounded-xl mx-auto mb-5 shadow-sm border border-brand-border"
        />
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-brand-accentDark uppercase mb-2">
          <Lock size={12} /> Restricted Area
        </span>
        <h1 className="text-2xl font-serif text-brand-primary mb-2">Admin Login</h1>
        <p className="text-gray-500 mb-6 text-xs">
          Sign in with your administrator credentials to manage pages, books, and exams.
        </p>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium text-left">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-brand-primary text-white font-bold text-sm rounded-xl hover:bg-brand-primaryHover transition-all shadow-md mt-2"
          >
            Sign In to Admin
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  useDocumentTitle('Admin Control Center');
  const { isAdminAuthenticated, adminUser, adminLogout } = useAuthStore();
  const { books, fetchBooks, addCustomBook, deleteBook } = useBookStore();
  const {
    content,
    fetchSiteContent,
    updateSection,
    resetSection,
    addCustomExam,
    deleteCustomExam,
    isSaving,
  } = useSiteContentStore();
  const { addToast } = useToastStore();

  const [activeTab, setActiveTab] = useState('pages');
  const [activePageSection, setActivePageSection] = useState('home');
  const [draftSection, setDraftSection] = useState(() => structuredClone(content.home));

  // Book Upload State
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Ordinary Level');
  const [subCategory, setSubCategory] = useState('');
  const [pagesInput, setPagesInput] = useState('');
  const [pdfPages, setPdfPages] = useState([]);
  const [fileName, setFileName] = useState('');

  // Exam Pattern Builder State
  const [examTitle, setExamTitle] = useState('');
  const [questions, setQuestions] = useState([
    { question: '', options: ['', '', '', ''], correctAnswer: 0 },
  ]);

  useEffect(() => {
    if (isAdminAuthenticated) {
      fetchBooks();
      fetchSiteContent();
    }
  }, [isAdminAuthenticated, fetchBooks, fetchSiteContent]);

  useEffect(() => {
    if (content[activePageSection]) {
      setDraftSection(structuredClone(content[activePageSection]));
    }
  }, [activePageSection, content]);

  if (!isAdminAuthenticated) {
    return <AdminLoginScreen />;
  }

  const handleFieldChange = (field, value) => {
    setDraftSection((prev) => ({ ...prev, [field]: value }));
  };

  const handlePillarChange = (index, field, value) => {
    setDraftSection((prev) => {
      const pillars = [...(prev.pillars || [])];
      pillars[index] = { ...pillars[index], [field]: value };
      return { ...prev, pillars };
    });
  };

  const handleAddPillar = () => {
    setDraftSection((prev) => ({
      ...prev,
      pillars: [...(prev.pillars || []), { title: '', description: '' }],
    }));
  };

  const handleRemovePillar = (index) => {
    setDraftSection((prev) => ({
      ...prev,
      pillars: (prev.pillars || []).filter((_, i) => i !== index),
    }));
  };

  const handleSaveSection = async (e) => {
    e.preventDefault();
    const res = await updateSection(activePageSection, draftSection);
    const label = PAGE_SECTIONS.find((s) => s.id === activePageSection)?.label || 'Page';
    if (res.savedToServer) {
      addToast(`${label} content saved to server!`, 'success');
    } else {
      addToast(`${label} content saved locally (server sync pending).`, 'success');
    }
  };

  const handleResetSection = async () => {
    await resetSection(activePageSection);
    const label = PAGE_SECTIONS.find((s) => s.id === activePageSection)?.label || 'Page';
    addToast(`${label} reset to default text.`);
  };

  // Handle File Upload & Auto-Parsing
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      let extractedPages;

      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
        extractedPages = [];
        let totalSize = 0;

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          const page = await pdf.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1.35 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext('2d');
          if (!context) throw new Error('Could not prepare a PDF page for the reader.');

          await page.render({ canvasContext: context, viewport }).promise;
          const pageImage = canvas.toDataURL('image/jpeg', 0.78);
          totalSize += pageImage.length;
          canvas.width = 0;
          canvas.height = 0;

          if (totalSize > 40 * 1024 * 1024) {
            throw new Error(
              'This PDF is too large to save as reader pages. Split it into smaller files and try again.'
            );
          }
          extractedPages.push(pageImage);
        }

        if (extractedPages.length === 0) {
          throw new Error('No pages were found in this PDF.');
        }
      } else if (file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt')) {
        const text = await file.text();
        extractedPages = text
          .split(/\r?\n\r?\n/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean)
          .reduce((pages, paragraph) => {
            const lastPage = pages.at(-1);
            if (lastPage && lastPage.length + paragraph.length < 800) {
              pages[pages.length - 1] = `${lastPage}\n\n${paragraph}`;
            } else {
              pages.push(paragraph);
            }
            return pages;
          }, []);
      } else {
        throw new Error('Please choose a PDF or plain text (.txt) file.');
      }

      if (!extractedPages.length) throw new Error('No readable text was found in this file.');

      const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setTitle(cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1));
      setAuthor('Mohammad Ali Yusuf Hossain');
      setFileName(file.name);
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        setPdfPages(extractedPages);
        setPagesInput('');
        addToast(`Prepared ${extractedPages.length} PDF pages. Publish the book to save them.`);
      } else {
        setPdfPages([]);
        setPagesInput(extractedPages.join('\n---\n'));
        addToast(
          `Extracted ${extractedPages.length} pages from "${file.name}". Publish the book to save it.`
        );
      }
    } catch (error) {
      setFileName('');
      setPdfPages([]);
      addToast(error.message || 'Could not read this file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!title || !author || (!pagesInput && !pdfPages.length)) {
      addToast('Please fill in all book details and upload a PDF or text file.', 'error');
      return;
    }

    const pagesArray = pdfPages.length
      ? pdfPages
      : pagesInput
          .split('\n---\n')
          .map((p) => p.trim())
          .filter(Boolean);

    const newBook = {
      title,
      author,
      category,
      subCategory: subCategory.trim() || 'General',
      cover: '#1e3a8a',
      pages: pagesArray.length > 0 ? pagesArray : [pagesInput],
    };

    try {
      await addCustomBook(newBook);
      addToast(`Successfully published "${title}" to the Digital Library!`, 'success');
      setTitle('');
      setAuthor('');
      setCategory('Ordinary Level');
      setSubCategory('');
      setPagesInput('');
      setPdfPages([]);
      setFileName('');
    } catch {
      addToast(
        'The book could not be saved. Check the backend connection and try again.',
        'error'
      );
    }
  };

  const handleAddQuestionField = () => {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], correctAnswer: 0 }]);
  };

  const handleQuestionChange = (index, value) => {
    const updated = [...questions];
    updated[index].question = value;
    setQuestions(updated);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleExamSubmit = async (e) => {
    e.preventDefault();
    if (!examTitle.trim()) {
      addToast('Please provide an exam title.', 'error');
      return;
    }
    const validQuestions = questions.filter(
      (q) => q.question.trim() && q.options.some((o) => o.trim())
    );
    if (!validQuestions.length) {
      addToast('Please enter at least one question with options.', 'error');
      return;
    }

    await addCustomExam({
      title: examTitle.trim(),
      questions: validQuestions,
    });
    addToast(
      `Exam "${examTitle}" saved with ${validQuestions.length} question(s)!`,
      'success'
    );
    setExamTitle('');
    setQuestions([{ question: '', options: ['', '', '', ''], correctAnswer: 0 }]);
  };

  const handleAdminLogout = () => {
    adminLogout();
    addToast('Logged out of Admin Dashboard.');
  };

  return (
    <div className="w-full h-full flex flex-col flex-1 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-12">
      {/* Top Banner */}
      <div className="mb-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shrink-0 bg-[#fbfaf6] p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-4">
          <img
            src="/logo.jpeg"
            alt="Logo"
            className="w-12 h-12 object-cover rounded-xl border border-brand-border shadow-xs shrink-0"
          />
          <div>
            <span className="text-xs font-bold tracking-widest text-brand-accentDark mb-1 flex items-center gap-2">
              <ShieldAlert size={14} /> SYSTEM CONTROL CENTER • {adminUser?.email}
            </span>
            <h1 className="text-2xl md:text-3xl text-brand-primary font-serif">
              Admin Management Dashboard
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
            <button
              onClick={() => setActiveTab('pages')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'pages'
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <LayoutTemplate size={15} /> Pages & Text
            </button>
            <button
              onClick={() => setActiveTab('books')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'books'
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <BookPlus size={15} /> Books & PDF
            </button>
            <button
              onClick={() => setActiveTab('exams')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'exams'
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Layers size={15} /> Exam Builder
            </button>
          </div>

          <button
            onClick={handleAdminLogout}
            className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 bg-white border border-red-200 hover:bg-red-50 transition-all flex items-center gap-1.5 shadow-sm"
            title="Sign out of Admin"
          >
            <LogOut size={14} /> Admin Logout
          </button>
        </div>
      </div>

      {/* TAB 1: PAGE CONTENT & TEXT MANAGER */}
      {activeTab === 'pages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar Page Selector */}
          <div className="lg:col-span-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm h-fit">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-3 py-2">
              Select Page to Edit
            </h2>
            <div className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {PAGE_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActivePageSection(sec.id)}
                  className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    activePageSection === sec.id
                      ? 'bg-brand-primary text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          {/* Page Content Editor Form */}
          <form
            onSubmit={handleSaveSection}
            className="lg:col-span-9 bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-xl space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-serif font-bold text-brand-primary">
                  Edit {PAGE_SECTIONS.find((s) => s.id === activePageSection)?.label}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Update headings, paragraphs, buttons, and labels shown to visitors.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetSection}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw size={14} /> Reset Default
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-brand-primary hover:bg-brand-primaryHover transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <Save size={14} /> {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>

            {activePageSection === 'home' && (
              <div className="space-y-4">
                <FieldInput
                  label="Top Badge Text"
                  value={draftSection.badge || ''}
                  onChange={(v) => handleFieldChange('badge', v)}
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <FieldInput
                    label="Main Heading (Line 1)"
                    value={draftSection.headingLine1 || ''}
                    onChange={(v) => handleFieldChange('headingLine1', v)}
                  />
                  <FieldInput
                    label="Highlighted Heading (Line 2)"
                    value={draftSection.headingHighlight || ''}
                    onChange={(v) => handleFieldChange('headingHighlight', v)}
                  />
                </div>
                <FieldTextarea
                  label="Hero Description Paragraph"
                  rows={5}
                  value={draftSection.description || ''}
                  onChange={(v) => handleFieldChange('description', v)}
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <FieldInput
                    label="Primary Button Text"
                    value={draftSection.primaryCta || ''}
                    onChange={(v) => handleFieldChange('primaryCta', v)}
                  />
                  <FieldInput
                    label="Secondary Link Text"
                    value={draftSection.secondaryCta || ''}
                    onChange={(v) => handleFieldChange('secondaryCta', v)}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <FieldInput
                    label="Featured Book Card 1 Title"
                    value={draftSection.card1Title || ''}
                    onChange={(v) => handleFieldChange('card1Title', v)}
                  />
                  <FieldInput
                    label="Featured Book Card 2 Title"
                    value={draftSection.card2Title || ''}
                    onChange={(v) => handleFieldChange('card2Title', v)}
                  />
                </div>
              </div>
            )}

            {activePageSection === 'about' && (
              <div className="space-y-4">
                <FieldInput
                  label="Top Badge Text"
                  value={draftSection.badge || ''}
                  onChange={(v) => handleFieldChange('badge', v)}
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <FieldInput
                    label="Main Heading (Line 1)"
                    value={draftSection.headingLine1 || ''}
                    onChange={(v) => handleFieldChange('headingLine1', v)}
                  />
                  <FieldInput
                    label="Highlighted Heading (Line 2)"
                    value={draftSection.headingHighlight || ''}
                    onChange={(v) => handleFieldChange('headingHighlight', v)}
                  />
                </div>
                <FieldTextarea
                  label="About Introduction Paragraph"
                  rows={4}
                  value={draftSection.description || ''}
                  onChange={(v) => handleFieldChange('description', v)}
                />

                <div className="pt-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-700 uppercase">
                      Feature Pillars / Sections
                    </label>
                    <button
                      type="button"
                      onClick={handleAddPillar}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-brand-dark text-xs font-bold rounded-lg flex items-center gap-1"
                    >
                      <Plus size={14} /> Add Pillar
                    </button>
                  </div>
                  {(draftSection.pillars || []).map((pillar, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-primary">
                          Pillar 0{idx + 1}
                        </span>
                        {(draftSection.pillars || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePillar(idx)}
                            className="text-gray-400 hover:text-red-600 p-1"
                            title="Remove pillar"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      <FieldInput
                        label="Title"
                        value={pillar.title || ''}
                        onChange={(v) => handlePillarChange(idx, 'title', v)}
                      />
                      <FieldTextarea
                        label="Description"
                        rows={2}
                        value={pillar.description || ''}
                        onChange={(v) => handlePillarChange(idx, 'description', v)}
                      />
                    </div>
                  ))}
                </div>

                <FieldInput
                  label="Bottom Button Text"
                  value={draftSection.ctaText || ''}
                  onChange={(v) => handleFieldChange('ctaText', v)}
                />
              </div>
            )}

            {activePageSection === 'contact' && (
              <div className="space-y-4">
                <FieldInput
                  label="Top Badge Text"
                  value={draftSection.badge || ''}
                  onChange={(v) => handleFieldChange('badge', v)}
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <FieldInput
                    label="Main Heading (Line 1)"
                    value={draftSection.headingLine1 || ''}
                    onChange={(v) => handleFieldChange('headingLine1', v)}
                  />
                  <FieldInput
                    label="Highlighted Heading (Line 2)"
                    value={draftSection.headingHighlight || ''}
                    onChange={(v) => handleFieldChange('headingHighlight', v)}
                  />
                </div>
                <FieldTextarea
                  label="Contact Description"
                  rows={3}
                  value={draftSection.description || ''}
                  onChange={(v) => handleFieldChange('description', v)}
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <FieldInput
                    label="Contact Email Address"
                    value={draftSection.email || ''}
                    onChange={(v) => handleFieldChange('email', v)}
                  />
                  <FieldInput
                    label="Submit Button Text"
                    value={draftSection.submitButtonText || ''}
                    onChange={(v) => handleFieldChange('submitButtonText', v)}
                  />
                </div>
              </div>
            )}

            {activePageSection === 'library' && (
              <div className="space-y-4">
                <FieldInput
                  label="Top Badge Text"
                  value={draftSection.badge || ''}
                  onChange={(v) => handleFieldChange('badge', v)}
                />
                <FieldInput
                  label="Page Heading"
                  value={draftSection.heading || ''}
                  onChange={(v) => handleFieldChange('heading', v)}
                />
                <FieldInput
                  label="Search Bar Placeholder"
                  value={draftSection.searchPlaceholder || ''}
                  onChange={(v) => handleFieldChange('searchPlaceholder', v)}
                />
                <FieldInput
                  label="Empty Library Message"
                  value={draftSection.emptyMessage || ''}
                  onChange={(v) => handleFieldChange('emptyMessage', v)}
                />
              </div>
            )}

            {activePageSection === 'exam' && (
              <div className="space-y-4">
                <FieldInput
                  label="Top Badge Text"
                  value={draftSection.badge || ''}
                  onChange={(v) => handleFieldChange('badge', v)}
                />
                <FieldInput
                  label="Exam Page Heading"
                  value={draftSection.heading || ''}
                  onChange={(v) => handleFieldChange('heading', v)}
                />
                <FieldTextarea
                  label="Exam Description"
                  rows={3}
                  value={draftSection.description || ''}
                  onChange={(v) => handleFieldChange('description', v)}
                />
                <FieldInput
                  label="Empty Exam Message"
                  value={draftSection.emptyMessage || ''}
                  onChange={(v) => handleFieldChange('emptyMessage', v)}
                />
              </div>
            )}

            {activePageSection === 'login' && (
              <div className="space-y-4">
                <FieldInput
                  label="Login Heading"
                  value={draftSection.heading || ''}
                  onChange={(v) => handleFieldChange('heading', v)}
                />
                <FieldInput
                  label="Login Subtitle"
                  value={draftSection.subtitle || ''}
                  onChange={(v) => handleFieldChange('subtitle', v)}
                />
                <FieldInput
                  label="Button Text"
                  value={draftSection.buttonText || ''}
                  onChange={(v) => handleFieldChange('buttonText', v)}
                />
                <FieldInput
                  label="Footer Note"
                  value={draftSection.footerNote || ''}
                  onChange={(v) => handleFieldChange('footerNote', v)}
                />
              </div>
            )}

            {activePageSection === 'site' && (
              <div className="space-y-4">
                <FieldInput
                  label="Site Brand Name (Header & Footer)"
                  value={draftSection.brandName || ''}
                  onChange={(v) => handleFieldChange('brandName', v)}
                />
                <FieldInput
                  label="Footer Tagline"
                  value={draftSection.footerTagline || ''}
                  onChange={(v) => handleFieldChange('footerTagline', v)}
                />
                <FieldInput
                  label="Footer Copyright Name"
                  value={draftSection.footerCopyright || ''}
                  onChange={(v) => handleFieldChange('footerCopyright', v)}
                />
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB 2: BOOK & PDF UPLOADER */}
      {activeTab === 'books' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-xl flex flex-col">
            <h2 className="text-lg font-serif font-bold text-brand-primary mb-4 flex items-center gap-2">
              <FileText size={20} className="text-brand-accentDark" /> Upload PDF Document or Book
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Upload your PDF/text files (e.g., Role of ICT in Accounting) to automatically parse
              pages into the 3D book reader.
            </p>

            {/* Drag & Drop File Upload Box */}
            <div className="mb-6 border-2 border-dashed border-gray-300 hover:border-brand-primary rounded-2xl p-6 text-center bg-gray-50 transition-all relative">
              <input
                type="file"
                accept=".pdf,.txt,application/pdf,text/plain"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex flex-col items-center justify-center gap-2">
                <div className="w-12 h-12 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center">
                  <UploadCloud size={24} />
                </div>
                <span className="text-sm font-bold text-brand-dark">
                  {fileName ? `Loaded: ${fileName}` : 'Click to upload PDF or drag & drop files here'}
                </span>
                <span className="text-[11px] text-gray-400">
                  Supports PDF, TXT, and Document exports
                </span>
              </div>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-4 flex-1 flex flex-col">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Book Title
                </label>
                <input
                  type="text"
                  placeholder="e.g., Role of ICT in Accounting"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Author / Publisher
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Mohammad Ali Yusuf Hossain"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                  >
                    <option value="Ordinary Level">Ordinary Level</option>
                    <option value="Advanced Level">Advanced Level</option>
                    <option value="Blog">Blog</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Subcategory
                </label>
                <input
                  type="text"
                  placeholder="e.g., Accounting, ICT, General"
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-brand-primary text-white font-bold text-sm rounded-xl hover:bg-brand-primaryHover transition-all shadow-md flex items-center justify-center gap-2 mt-4"
              >
                <BookPlus size={18} /> Publish Book to Library
              </button>
            </form>
          </div>

          {/* Existing Books Overview */}
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-xl flex flex-col">
            <h2 className="text-lg font-serif font-bold text-brand-primary mb-4 flex items-center gap-2">
              <Layers size={20} className="text-brand-accentDark" /> Active Library Catalog (
              {books.length})
            </h2>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 max-h-[550px]">
              {books.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-12">
                  No books currently in the library.
                </p>
              ) : (
                books.map((b) => {
                  const pageCount = b._count?.pages ?? b.pages?.length;
                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-14 rounded shadow-sm shrink-0"
                          style={{ backgroundColor: b.cover || '#1e3a8a' }}
                        />
                        <div>
                          <h4 className="font-bold text-sm text-brand-dark">{b.title}</h4>
                          <p className="text-xs text-gray-500">
                            {b.author}
                            {typeof pageCount === 'number' ? ` • ${pageCount} Pages` : ''}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          deleteBook(b.id);
                          addToast(`Removed "${b.title}" from catalog.`);
                        }}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete book"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EXAM & QUESTION PATTERN BUILDER */}
      {activeTab === 'exams' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl mx-auto w-full">
          <div className="lg:col-span-8 bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-xl">
            <h2 className="text-xl font-serif font-bold text-brand-primary mb-2 flex items-center gap-2">
              <Layers size={22} className="text-brand-accentDark" /> Create Custom Exam & Question
              Patterns
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Build certification exams or chapter tests for your library readers. Saved exams
              appear directly on the Exam page.
            </p>

            <form onSubmit={handleExamSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Exam / Assessment Title
                </label>
                <input
                  type="text"
                  placeholder="e.g., Role of ICT in Accounting - Final Assessment"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                />
              </div>

              <div className="space-y-6">
                {questions.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="p-5 rounded-2xl border border-gray-200 bg-gray-50/50 space-y-4"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-brand-primary uppercase">
                        Question {qIdx + 1}
                      </span>
                    </div>

                    <input
                      type="text"
                      placeholder="Enter question statement..."
                      value={q.question}
                      onChange={(e) => handleQuestionChange(qIdx, e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${qIdx}`}
                            checked={q.correctAnswer === oIdx}
                            onChange={() => {
                              const updated = [...questions];
                              updated[qIdx].correctAnswer = oIdx;
                              setQuestions(updated);
                            }}
                            title="Mark as correct answer"
                            className="w-4 h-4 text-brand-primary"
                          />
                          <input
                            type="text"
                            placeholder={`Option ${oIdx + 1}`}
                            value={opt}
                            onChange={(e) => handleOptionChange(qIdx, oIdx, e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4">
                <button
                  type="button"
                  onClick={handleAddQuestionField}
                  className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-brand-dark text-xs font-bold rounded-xl transition-all flex items-center gap-2"
                >
                  <Plus size={16} /> Add Another Question
                </button>

                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-primary text-white font-bold text-sm rounded-xl hover:bg-brand-primaryHover transition-all shadow-md flex items-center gap-2"
                >
                  <CheckCircle2 size={18} /> Save & Deploy Exam Pattern
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-xl h-fit">
            <h3 className="text-base font-serif font-bold text-brand-primary mb-4">
              Saved Custom Exams ({(content.customExams || []).length})
            </h3>
            {(content.customExams || []).length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">
                No custom exams yet. Create one to show it on the Exam page.
              </p>
            ) : (
              <div className="space-y-3">
                {(content.customExams || []).map((ex) => (
                  <div
                    key={ex.id}
                    className="p-3.5 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-brand-dark truncate">{ex.title}</h4>
                      <p className="text-[11px] text-gray-500">
                        {ex.questions?.length || 0} question(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCustomExam(ex.id);
                        addToast(`Deleted exam "${ex.title}".`);
                      }}
                      className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete exam"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FieldInput({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent focus:bg-white"
      />
    </div>
  );
}

function FieldTextarea({ label, value, onChange, rows = 4 }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent focus:bg-white leading-relaxed"
      />
    </div>
  );
}
