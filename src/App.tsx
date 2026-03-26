/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, GenerateContentResponse, ThinkingLevel } from "@google/genai";
import { 
  Search, 
  MapPin, 
  Globe, 
  BarChart3, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Users, 
  Zap,
  ArrowRight,
  Loader2,
  ChevronRight,
  Star,
  ExternalLink,
  Info,
  Download,
  CheckSquare,
  Square,
  Trophy,
  Target,
  Layout
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { 
  ResponsiveContainer, 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { cn } from './lib/utils';

// --- Types ---

interface BusinessInfo {
  name: string;
  location: string;
  website: string;
}

interface SEOReport {
  summary: string;
  localPresence: string;
  competition: string;
  actionPlan: string[];
  scorecard: { category: string; score: number }[];
  competitorComparison: { name: string; reviews: number; rating: number; websiteStrength: string }[];
  localKeywords: { keyword: string; intent: string; difficulty: string }[];
  groundingSources: { title: string; uri: string }[];
}

// --- Components ---

const Header = () => (
  <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="bg-zinc-900 text-white p-1.5 rounded-lg">
          <TrendingUp size={20} />
        </div>
        <span className="font-bold text-lg tracking-tight">LocalSEO<span className="text-zinc-500">Expert</span></span>
      </div>
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
        <a href="#" className="hover:text-zinc-900 transition-colors">How it works</a>
        <a href="#" className="hover:text-zinc-900 transition-colors">Case Studies</a>
        <a href="#" className="hover:text-zinc-900 transition-colors">Pricing</a>
      </nav>
      <button className="text-sm font-semibold bg-zinc-900 text-white px-4 py-2 rounded-full hover:bg-zinc-800 transition-all active:scale-95">
        Get Started
      </button>
    </div>
  </header>
);

const Footer = () => (
  <footer className="border-t border-zinc-200 py-12 bg-zinc-50">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={20} className="text-zinc-900" />
            <span className="font-bold text-lg tracking-tight">LocalSEO Expert</span>
          </div>
          <p className="text-zinc-500 text-sm max-w-xs">
            Helping small businesses dominate their local market through AI-powered SEO insights and actionable geo-strategies.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-4">Resources</h4>
          <ul className="space-y-2 text-sm text-zinc-500">
            <li><a href="#" className="hover:text-zinc-900">SEO Guide</a></li>
            <li><a href="#" className="hover:text-zinc-900">GBP Optimization</a></li>
            <li><a href="#" className="hover:text-zinc-900">Keyword Research</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-4">Company</h4>
          <ul className="space-y-2 text-sm text-zinc-500">
            <li><a href="#" className="hover:text-zinc-900">About Us</a></li>
            <li><a href="#" className="hover:text-zinc-900">Contact</a></li>
            <li><a href="#" className="hover:text-zinc-900">Privacy</a></li>
          </ul>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-zinc-200 text-center text-xs text-zinc-400">
        © {new Date().getFullYear()} LocalSEO Expert. All rights reserved.
      </div>
    </div>
  </footer>
);

export default function App() {
  const [business, setBusiness] = useState<BusinessInfo>({ name: '', location: '', website: '' });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<SEOReport | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'presence' | 'competition' | 'action' | 'keywords'>('summary');

  const reportRef = useRef<HTMLDivElement>(null);

  const [loadingMessage, setLoadingMessage] = useState("Analyzing your local presence...");

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAnalyzing) {
      const messages = [
        "Searching Google Maps for your business...",
        "Analyzing your top local competitors...",
        "Checking for citation consistency...",
        "Identifying low-hanging SEO fruit...",
        "Generating your custom action plan...",
        "Almost there, finalizing your report..."
      ];
      let i = 0;
      interval = setInterval(() => {
        setLoadingMessage(messages[i % messages.length]);
        i++;
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const exportToPDF = async () => {
    if (!reportRef.current) return;
    
    const canvas = await html2canvas(reportRef.current, {
      scale: 2,
      useCORS: true,
      logging: false
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${business.name.replace(/\s+/g, '_')}_SEO_Audit.pdf`);
  };

  const toggleTask = (index: number) => {
    const newCompleted = new Set(completedTasks);
    if (newCompleted.has(index)) {
      newCompleted.delete(index);
    } else {
      newCompleted.add(index);
    }
    setCompletedTasks(newCompleted);
  };

  const analyzeBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business.name || !business.location) {
      setError("Please provide at least the business name and location.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setReport(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const prompt = `
        Analyze this business for local SEO:
        Name: ${business.name}
        Location: ${business.location}
        Website: ${business.website || 'N/A'}
        
        Tasks:
        1. Find their Google Business Profile.
        2. Identify 3 local competitors with their review count and rating.
        3. Analyze local SEO status and provide a scorecard (0-100) for: GBP Optimization, Review Strength, Citation Consistency, Website SEO.
        4. Identify 5 high-intent local keywords.
        5. Give 5-7 actionable steps as an array of strings.
        
        Return JSON: { 
          summary: string, 
          localPresence: string, 
          competition: string, 
          actionPlan: string[], 
          scorecard: [{category, score}], 
          competitorComparison: [{name, reviews, rating, websiteStrength}], 
          localKeywords: [{keyword, intent, difficulty}] 
        }
      `;

      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Analysis timed out. Please try again.")), 60000); // 60s timeout
      });

      const aiPromise = ai.models.generateContent({
        model: "gemini-3.1-flash-lite-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          tools: [{ googleSearch: {} }],
          maxOutputTokens: 2000
        }
      });

      const response = await Promise.race([aiPromise, timeoutPromise]) as GenerateContentResponse;

      const data = JSON.parse(response.text || '{}');
      
      // Extract grounding sources
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks
        .filter(chunk => chunk.web || chunk.maps)
        .map(chunk => ({
          title: chunk.web?.title || chunk.maps?.title || 'Source',
          uri: chunk.web?.uri || chunk.maps?.uri || '#'
        }));

      const ensureString = (val: any, fallback: string) => {
        if (typeof val === 'string') return val;
        if (val && typeof val === 'object') return JSON.stringify(val, null, 2);
        return fallback;
      };

      setReport({
        summary: ensureString(data.summary, "No summary generated."),
        localPresence: ensureString(data.localPresence, "No presence data generated."),
        competition: ensureString(data.competition, "No competition data generated."),
        actionPlan: Array.isArray(data.actionPlan) ? data.actionPlan : [ensureString(data.actionPlan, "No action plan generated.")],
        scorecard: data.scorecard || [],
        competitorComparison: data.competitorComparison || [],
        localKeywords: data.localKeywords || [],
        groundingSources: sources
      });
      setCompletedTasks(new Set());
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during analysis. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 selection:bg-zinc-900 selection:text-white">
      <Header />

      <main>
        {/* Hero Section */}
        <section className="relative py-20 overflow-hidden border-b border-zinc-100">
          <div className="max-w-7xl mx-auto px-4 relative z-10">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-block px-3 py-1 rounded-full bg-zinc-100 text-zinc-600 text-xs font-bold uppercase tracking-wider mb-6">
                  AI-Powered Local Growth
                </span>
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[0.9] mb-8">
                  Dominate your <span className="text-zinc-400 italic">local market</span> with precision.
                </h1>
                <p className="text-xl text-zinc-500 mb-10 leading-relaxed max-w-2xl">
                  Get a professional SEO audit for your small business in seconds. We analyze your GBP, citations, and competition to give you a winning geo-strategy.
                </p>
              </motion.div>

              <motion.form 
                onSubmit={analyzeBusiness}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-white p-2 rounded-3xl border border-zinc-200 shadow-2xl shadow-zinc-200/50 flex flex-col md:flex-row gap-2"
              >
                <div className="flex-1 flex items-center px-4 py-3 border-b md:border-b-0 md:border-r border-zinc-100">
                  <Search size={18} className="text-zinc-400 mr-3" />
                  <input 
                    type="text" 
                    placeholder="Business Name (e.g. Joe's Pizza)"
                    className="w-full outline-none text-sm font-medium placeholder:text-zinc-300"
                    value={business.name}
                    onChange={e => setBusiness({...business, name: e.target.value})}
                  />
                </div>
                <div className="flex-1 flex items-center px-4 py-3 border-b md:border-b-0 md:border-r border-zinc-100">
                  <MapPin size={18} className="text-zinc-400 mr-3" />
                  <input 
                    type="text" 
                    placeholder="Location (e.g. Brooklyn, NY)"
                    className="w-full outline-none text-sm font-medium placeholder:text-zinc-300"
                    value={business.location}
                    onChange={e => setBusiness({...business, location: e.target.value})}
                  />
                </div>
                <button 
                  disabled={isAnalyzing}
                  className="bg-zinc-900 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed min-w-[200px]"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      {loadingMessage}
                    </>
                  ) : (
                    <>
                      Run Audit
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </motion.form>
              
              {error && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="mt-4 flex items-center gap-2 text-red-500 text-sm font-medium"
                >
                  <AlertCircle size={16} />
                  {error}
                </motion.div>
              )}
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-1/3 h-full bg-zinc-50 -z-10 skew-x-12 transform translate-x-1/4" />
        </section>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {report && (
            <motion.section 
              id="report"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              className="py-20 bg-zinc-50"
            >
              <div className="max-w-7xl mx-auto px-4">
                <div className="flex flex-col md:flex-row gap-12">
                  {/* Sidebar Navigation */}
                  <div className="w-full md:w-64 shrink-0">
                    <div className="sticky top-24 space-y-1">
                      <TabButton 
                        active={activeTab === 'summary'} 
                        onClick={() => setActiveTab('summary')}
                        icon={<Info size={18} />}
                        label="Executive Summary"
                      />
                      <TabButton 
                        active={activeTab === 'presence'} 
                        onClick={() => setActiveTab('presence')}
                        icon={<MapPin size={18} />}
                        label="Local Presence"
                      />
                      <TabButton 
                        active={activeTab === 'competition'} 
                        onClick={() => setActiveTab('competition')}
                        icon={<Users size={18} />}
                        label="Competition"
                      />
                      <TabButton 
                        active={activeTab === 'action'} 
                        onClick={() => setActiveTab('action')}
                        icon={<Zap size={18} />}
                        label="Action Plan"
                      />
                      <TabButton 
                        active={activeTab === 'keywords'} 
                        onClick={() => setActiveTab('keywords')}
                        icon={<Target size={18} />}
                        label="Keywords"
                      />
                    </div>

                    <button 
                      onClick={exportToPDF}
                      className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-bold bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-all"
                    >
                      <Download size={18} />
                      Export PDF Report
                    </button>

                    <div className="mt-12 p-6 bg-white rounded-3xl border border-zinc-200">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">Sources</h4>
                      <div className="space-y-3">
                        {report.groundingSources.map((source, i) => (
                          <a 
                            key={i} 
                            href={source.uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-start gap-2 text-xs text-zinc-600 hover:text-zinc-900 transition-colors group"
                          >
                            <ExternalLink size={12} className="mt-0.5 shrink-0" />
                            <span className="line-clamp-2 group-hover:underline">{source.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Content Area */}
                  <div className="flex-1 bg-white rounded-[40px] border border-zinc-200 shadow-xl shadow-zinc-200/20 overflow-hidden min-h-[600px]" ref={reportRef}>
                    <div className="p-8 md:p-12">
                      <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                        className="prose prose-zinc max-w-none prose-headings:tracking-tight prose-headings:font-bold prose-p:text-zinc-600 prose-p:leading-relaxed"
                      >
                        {activeTab === 'summary' && (
                          <div>
                            <div className="flex items-center justify-between mb-8">
                              <h2 className="text-3xl m-0">Executive Summary</h2>
                              <div className="flex items-center gap-2 px-4 py-2 bg-zinc-100 rounded-full text-xs font-bold text-zinc-600">
                                <Trophy size={14} className="text-yellow-500" />
                                Local SEO Audit
                              </div>
                            </div>
                            
                            {/* Scorecard Visualization */}
                            {report.scorecard.length > 0 && (
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                                <div className="bg-zinc-50 p-6 rounded-[32px] border border-zinc-100">
                                  <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6">SEO Scorecard</h4>
                                  <div className="h-[250px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={report.scorecard}>
                                        <PolarGrid stroke="#e4e4e7" />
                                        <PolarAngleAxis dataKey="category" tick={{ fill: '#71717a', fontSize: 10 }} />
                                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                        <Radar
                                          name="Score"
                                          dataKey="score"
                                          stroke="#18181b"
                                          fill="#18181b"
                                          fillOpacity={0.6}
                                        />
                                      </RadarChart>
                                    </ResponsiveContainer>
                                  </div>
                                </div>
                                <div className="flex flex-col justify-center gap-4">
                                  {report.scorecard.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-zinc-100 shadow-sm">
                                      <span className="text-sm font-medium text-zinc-600">{item.category}</span>
                                      <div className="flex items-center gap-3">
                                        <div className="w-24 h-2 bg-zinc-100 rounded-full overflow-hidden">
                                          <div 
                                            className="h-full bg-zinc-900 rounded-full" 
                                            style={{ width: `${item.score}%` }}
                                          />
                                        </div>
                                        <span className="text-sm font-bold text-zinc-900">{item.score}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            <ReactMarkdown>{report.summary}</ReactMarkdown>
                          </div>
                        )}
                        {activeTab === 'presence' && (
                          <div>
                            <h2 className="text-3xl mb-6">Local Presence Audit</h2>
                            <ReactMarkdown>{report.localPresence}</ReactMarkdown>
                          </div>
                        )}
                        {activeTab === 'competition' && (
                          <div>
                            <h2 className="text-3xl mb-6">Competitive Landscape</h2>
                            
                            {/* Competitor Comparison Visualization */}
                            {report.competitorComparison.length > 0 && (
                              <div className="mb-12">
                                <div className="bg-zinc-50 p-8 rounded-[32px] border border-zinc-100 mb-8">
                                  <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6">Review Comparison</h4>
                                  <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <BarChart data={report.competitorComparison} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
                                        <Tooltip 
                                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                          cursor={{ fill: '#f4f4f5' }}
                                        />
                                        <Bar dataKey="reviews" radius={[8, 8, 0, 0]}>
                                          {report.competitorComparison.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={index === 0 ? '#18181b' : '#a1a1aa'} />
                                          ))}
                                        </Bar>
                                      </BarChart>
                                    </ResponsiveContainer>
                                  </div>
                                </div>

                                <div className="overflow-x-auto">
                                  <table className="w-full text-left border-collapse">
                                    <thead>
                                      <tr className="border-b border-zinc-100">
                                        <th className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-zinc-400">Competitor</th>
                                        <th className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-zinc-400">Reviews</th>
                                        <th className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-zinc-400">Rating</th>
                                        <th className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-zinc-400">Website</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {report.competitorComparison.map((comp, i) => (
                                        <tr key={i} className="border-b border-zinc-50 hover:bg-zinc-50 transition-colors">
                                          <td className="py-4 px-4 font-bold text-zinc-900">{comp.name}</td>
                                          <td className="py-4 px-4 text-zinc-600 font-mono">{comp.reviews}</td>
                                          <td className="py-4 px-4">
                                            <div className="flex items-center gap-1 text-yellow-500">
                                              <Star size={14} fill="currentColor" />
                                              <span className="font-bold text-zinc-900">{comp.rating}</span>
                                            </div>
                                          </td>
                                          <td className="py-4 px-4">
                                            <span className={cn(
                                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                              comp.websiteStrength === 'Strong' ? "bg-green-100 text-green-700" : 
                                              comp.websiteStrength === 'Moderate' ? "bg-yellow-100 text-yellow-700" : 
                                              "bg-red-100 text-red-700"
                                            )}>
                                              {comp.websiteStrength}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}

                            <ReactMarkdown>{report.competition}</ReactMarkdown>
                          </div>
                        )}
                        {activeTab === 'keywords' && (
                          <div>
                            <h2 className="text-3xl mb-6">Local Keyword Discovery</h2>
                            <p className="text-zinc-500 mb-8">Target these high-intent local keywords to capture customers searching in your area.</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                              {report.localKeywords.map((kw, i) => (
                                <div key={i} className="p-6 bg-zinc-50 rounded-3xl border border-zinc-100 flex flex-col gap-4">
                                  <div className="flex items-center justify-between">
                                    <span className="text-lg font-bold text-zinc-900">{kw.keyword}</span>
                                    <span className={cn(
                                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                      kw.difficulty === 'Low' ? "bg-green-100 text-green-700" : 
                                      kw.difficulty === 'Medium' ? "bg-yellow-100 text-yellow-700" : 
                                      "bg-red-100 text-red-700"
                                    )}>
                                      {kw.difficulty} Difficulty
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                                    <Layout size={14} />
                                    <span>Intent: <span className="font-bold text-zinc-900">{kw.intent}</span></span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {activeTab === 'action' && (
                          <div>
                            <h2 className="text-3xl mb-6">Your Action Plan</h2>
                            <div className="bg-zinc-900 text-white p-8 rounded-[32px] mb-12 relative overflow-hidden">
                              <div className="relative z-10">
                                <h3 className="text-white mt-0 mb-4 flex items-center gap-2">
                                  <Zap size={20} className="text-yellow-400" />
                                  Immediate Priorities
                                </h3>
                                <p className="text-zinc-400 text-sm mb-0 max-w-md">
                                  Complete these tasks to see a significant boost in your local rankings within the next 30 days.
                                </p>
                              </div>
                              <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
                            </div>

                            <div className="space-y-4">
                              {report.actionPlan.map((task, i) => (
                                <button
                                  key={i}
                                  onClick={() => toggleTask(i)}
                                  className={cn(
                                    "w-full flex items-start gap-4 p-6 rounded-3xl border transition-all text-left group",
                                    completedTasks.has(i) 
                                      ? "bg-zinc-50 border-zinc-200 opacity-60" 
                                      : "bg-white border-zinc-100 hover:border-zinc-300 hover:shadow-lg hover:shadow-zinc-200/50"
                                  )}
                                >
                                  <div className={cn(
                                    "mt-1 shrink-0 transition-colors",
                                    completedTasks.has(i) ? "text-green-500" : "text-zinc-300 group-hover:text-zinc-900"
                                  )}>
                                    {completedTasks.has(i) ? <CheckSquare size={24} /> : <Square size={24} />}
                                  </div>
                                  <div>
                                    <p className={cn(
                                      "font-bold text-lg mb-1 transition-all",
                                      completedTasks.has(i) ? "line-through text-zinc-400" : "text-zinc-900"
                                    )}>
                                      {task}
                                    </p>
                                    <p className="text-sm text-zinc-500 m-0">Action Item {i + 1}</p>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Features / Why it matters */}
        {!report && (
          <section className="py-24">
            <div className="max-w-7xl mx-auto px-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                <FeatureCard 
                  icon={<MapPin className="text-zinc-900" />}
                  title="Geo-Targeted Analysis"
                  description="We analyze your business specifically for the neighborhoods and cities you serve."
                />
                <FeatureCard 
                  icon={<Search className="text-zinc-900" />}
                  title="GBP Health Check"
                  description="Identify missing categories, photo opportunities, and review management gaps."
                />
                <FeatureCard 
                  icon={<BarChart3 className="text-zinc-900" />}
                  title="Competitive Edge"
                  description="See exactly why your competitors are outranking you in the local pack."
                />
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

const TabButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all",
      active 
        ? "bg-zinc-900 text-white shadow-lg shadow-zinc-900/20" 
        : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
    )}
  >
    {icon}
    {label}
  </button>
);

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="group">
    <div className="w-12 h-12 bg-zinc-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-zinc-900 group-hover:text-white transition-all duration-500">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-3 tracking-tight">{title}</h3>
    <p className="text-zinc-500 leading-relaxed text-sm">
      {description}
    </p>
  </div>
);
