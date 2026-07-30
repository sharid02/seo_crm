'use client';

/**
 * SEO Team CRM - Landing Page
 *
 * A professional, animated landing page for the SEO Team CRM.
 * Features smooth scroll-triggered animations, interactive elements, and a modern design.
 */
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import {
  Globe,
  Users,
  ClipboardList,
  TrendingUp,
  Shield,
  Zap,
  BarChart3,
  FileText,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  ChevronDown,
  Search,
  Target,
  LineChart,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Animation Variants                                                */
/* ------------------------------------------------------------------ */

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: 'easeOut' as const },
  }),
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.8, ease: 'easeOut' as const } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: 'easeOut' as const } },
};

const slideInLeft = {
  hidden: { opacity: 0, x: -60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: 'easeOut' as const } },
};

const slideInRight = {
  hidden: { opacity: 0, x: 60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: 'easeOut' as const } },
};

/* ------------------------------------------------------------------ */
/*  Reusable Components                                               */
/* ------------------------------------------------------------------ */

function AnimatedSection({
  children,
  className = '',
  variants = fadeUp,
  custom,
}: {
  children: React.ReactNode;
  className?: string;
  variants?: any;
  custom?: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={variants}
      custom={custom}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function CountUp({ end, suffix = '' }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const step = Math.ceil(end / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, end]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                         */
/* ------------------------------------------------------------------ */

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* ==================== NAVIGATION ==================== */}
      <nav className="border-b bg-white/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200 group-hover:shadow-emerald-300 transition-shadow">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900 tracking-tight">
                SEO<span className="text-emerald-600">Team</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-gray-600 hover:text-emerald-600 transition-colors">
                Features
              </a>
              <a href="#workflow" className="text-sm font-medium text-gray-600 hover:text-emerald-600 transition-colors">
                Workflow
              </a>
              <a href="#modules" className="text-sm font-medium text-gray-600 hover:text-emerald-600 transition-colors">
                Modules
              </a>
              <a href="#stats" className="text-sm font-medium text-gray-600 hover:text-emerald-600 transition-colors">
                Impact
              </a>
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors px-4 py-2"
              >
                Sign In
              </Link>
              <Link href="/register">
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200 hover:shadow-emerald-300 transition-all">
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <motion.div
          initial={false}
          animate={{ height: mobileMenuOpen ? 'auto' : 0, opacity: mobileMenuOpen ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="md:hidden overflow-hidden border-t"
        >
          <div className="px-4 py-4 space-y-3">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-emerald-600 py-2">
              Features
            </a>
            <a href="#workflow" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-emerald-600 py-2">
              Workflow
            </a>
            <a href="#modules" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-emerald-600 py-2">
              Modules
            </a>
            <a href="#stats" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-emerald-600 py-2">
              Impact
            </a>
            <div className="pt-3 border-t flex flex-col gap-2">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full">Sign In</Button>
              </Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Get Started</Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </nav>

      {/* ==================== HERO SECTION ==================== */}
      <section ref={heroRef} className="relative overflow-hidden">
        {/* Background */}
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50" />
          {/* Animated Orbs */}
          <motion.div
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-20 left-[10%] w-72 h-72 bg-emerald-200/40 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-20 right-[10%] w-96 h-96 bg-teal-200/30 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ x: [0, 15, 0], y: [0, 15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-200/25 rounded-full blur-3xl"
          />
        </motion.div>

        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 -z-10 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Content */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="text-center lg:text-left"
            >
              <motion.div variants={fadeUp} custom={0}>
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-medium mb-6">
                  <Zap className="w-3.5 h-3.5" />
                  Task Management for SEO Teams
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                custom={1}
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.1]"
              >
                Manage SEO Work{' '}
                <span className="relative">
                  <span className="text-emerald-600">Together</span>
                  <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                    <motion.path
                      d="M2 8C50 2 150 2 198 8"
                      stroke="#10b981"
                      strokeWidth="4"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.2, delay: 0.8 }}
                    />
                  </svg>
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                custom={2}
                className="mt-6 text-lg sm:text-xl text-gray-600 leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                A focused CRM for SEO agencies. Bosses assign campaigns and tasks, employees track progress, and the whole team stays connected with built-in messaging.
              </motion.p>

              <motion.div
                variants={fadeUp}
                custom={3}
                className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
              >
                <Link href="/register">
                  <Button
                    size="lg"
                    className="gap-2 px-8 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-200 hover:shadow-emerald-300 transition-all text-base"
                  >
                    Start Free Trial
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="px-8 border-gray-300 hover:border-emerald-300 hover:text-emerald-700 transition-all text-base"
                  >
                    Sign In
                  </Button>
                </Link>
              </motion.div>

              {/* Trust badges */}
              <motion.div variants={fadeUp} custom={4} className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Free to start
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  No credit card
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Role-based access
                </span>
              </motion.div>
            </motion.div>

            {/* Right Visual - Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, x: 60, rotateY: -5 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="relative hidden lg:block"
            >
              <div className="relative">
                {/* Main Card */}
                <div className="bg-white rounded-2xl shadow-2xl shadow-gray-200/60 border border-gray-100 p-6 transform rotate-1 hover:rotate-0 transition-transform duration-500">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <Globe className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">SEO Dashboard</p>
                        <p className="text-xs text-gray-500">Team task overview</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full">Live</span>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {[
                      { label: 'Active Tasks', value: '342', icon: ClipboardList, color: 'bg-blue-50 text-blue-600' },
                      { label: 'Completed', value: '1,284', icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' },
                      { label: 'Team Members', value: '18', icon: Users, color: 'bg-purple-50 text-purple-600' },
                      { label: 'Clients', value: '86', icon: Globe, color: 'bg-orange-50 text-orange-600' },
                    ].map((stat) => (
                      <div key={stat.label} className="p-3 rounded-xl bg-gray-50/80">
                        <div className={`w-7 h-7 ${stat.color} rounded-lg flex items-center justify-center mb-2`}>
                          <stat.icon className="w-3.5 h-3.5" />
                        </div>
                        <p className="text-lg font-bold text-gray-900">{stat.value}</p>
                        <p className="text-xs text-gray-500">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Mini Task List */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Recent Tasks</p>
                    {[
                      { id: 'TSK-0042', client: 'Acme SEO', title: 'On-page audit', status: 'In Progress' },
                      { id: 'TSK-0041', client: 'TechStart Blog', title: 'Keyword research', status: 'Pending' },
                      { id: 'TSK-0040', client: 'E-commerce Plus', title: 'Backlink outreach', status: 'Completed' },
                    ].map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50/60 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                            <ClipboardList className="w-4 h-4 text-gray-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{task.title}</p>
                            <p className="text-xs text-gray-500">{task.client}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-900">{task.id}</p>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            task.status === 'Completed' ? 'bg-green-100 text-green-700' :
                            task.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {task.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating Cards */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-6 -right-6 bg-white rounded-xl shadow-xl border border-gray-100 p-4 w-48"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-900">Documents</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-2 bg-gray-100 rounded-full w-full" />
                    <div className="h-2 bg-gray-100 rounded-full w-3/4" />
                    <div className="h-2 bg-emerald-100 rounded-full w-1/2" />
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  className="absolute -bottom-4 -left-8 bg-white rounded-xl shadow-xl border border-gray-100 p-4 w-44"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                      <MessageSquare className="w-4 h-4 text-amber-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-900">Messages</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">1,240</p>
                  <p className="text-xs text-gray-500">Team messages this month</p>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Scroll Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="hidden lg:flex justify-center mt-16"
          >
            <motion.a
              href="#features"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex flex-col items-center gap-2 text-gray-400 hover:text-emerald-600 transition-colors"
            >
              <span className="text-xs font-medium">Explore Features</span>
              <ChevronDown className="w-5 h-5" />
            </motion.a>
          </motion.div>
        </div>
      </section>

      {/* ==================== FEATURES SECTION ==================== */}
      <section id="features" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-20">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium mb-4">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
              Everything Your{' '}
              <span className="text-emerald-600">SEO Team Needs</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              A focused suite of tools for SEO agencies to assign work, track progress, approve employees, and collaborate in real time.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: ClipboardList,
                title: 'Task Assignment',
                description: 'Bosses create tasks, set priorities and due dates, and assign work to the right team members.',
                color: 'bg-emerald-50 text-emerald-600',
                border: 'group-hover:border-emerald-200',
              },
              {
                icon: Users,
                title: 'Team Management',
                description: 'Approve new employees, manage roles, and oversee your entire SEO team from one dashboard.',
                color: 'bg-blue-50 text-blue-600',
                border: 'group-hover:border-blue-200',
              },
              {
                icon: BarChart3,
                title: 'Progress Tracking',
                description: 'Track task status from pending to in-progress, submitted, and completed with clear visibility.',
                color: 'bg-purple-50 text-purple-600',
                border: 'group-hover:border-purple-200',
              },
              {
                icon: MessageSquare,
                title: 'Real-Time Messaging',
                description: 'Built-in chat with file attachments so bosses and employees can discuss work without leaving the app.',
                color: 'bg-cyan-50 text-cyan-600',
                border: 'group-hover:border-cyan-200',
              },
              {
                icon: FileText,
                title: 'File Submissions',
                description: 'Employees upload deliverables and reports directly on tasks for easy review and approval.',
                color: 'bg-amber-50 text-amber-600',
                border: 'group-hover:border-amber-200',
              },
              {
                icon: Shield,
                title: 'Role-Based Access',
                description: 'Separate dashboards and permissions for bosses and employees keep operations secure and organized.',
                color: 'bg-indigo-50 text-indigo-600',
                border: 'group-hover:border-indigo-200',
              },
              {
                icon: TrendingUp,
                title: 'Dashboard Analytics',
                description: 'See active, pending, and completed tasks at a glance with role-specific dashboard stats.',
                color: 'bg-teal-50 text-teal-600',
                border: 'group-hover:border-teal-200',
              },
              {
                icon: Zap,
                title: 'Fast Approvals',
                description: 'Review and approve employee registrations and task submissions in just a few clicks.',
                color: 'bg-orange-50 text-orange-600',
                border: 'group-hover:border-orange-200',
              },
            ].map((feature, index) => (
              <AnimatedSection key={feature.title} variants={fadeUp} custom={index}>
                <div className={`group p-6 rounded-2xl bg-white border border-gray-100 hover:shadow-xl hover:shadow-gray-100/50 transition-all duration-300 ${feature.border} h-full`}>
                  <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== WORKFLOW SECTION ==================== */}
      <section id="workflow" className="py-24 bg-gray-50/70 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-200 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-200 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-20">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium mb-4">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
              Your SEO Workflow,{' '}
              <span className="text-emerald-600">Simplified</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              From task assignment to final delivery, keep every campaign on track with clarity and control.
            </p>
          </AnimatedSection>

          <div className="relative">
            {/* Connecting Line (desktop) */}
            <div className="hidden lg:block absolute top-24 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-emerald-200 via-teal-200 to-cyan-200" />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  number: '01',
                  icon: Target,
                  title: 'Create Task',
                  description: 'Bosses define SEO tasks with clear titles, descriptions, priorities, and due dates.',
                  color: 'bg-emerald-600',
                },
                {
                  number: '02',
                  icon: Users,
                  title: 'Assign Team',
                  description: 'Assign tasks to the right employees and track who is working on what.',
                  color: 'bg-blue-600',
                },
                {
                  number: '03',
                  icon: ClipboardList,
                  title: 'Work & Update',
                  description: 'Employees start tasks, add notes, upload files, and submit deliverables for review.',
                  color: 'bg-purple-600',
                },
                {
                  number: '04',
                  icon: CheckCircle2,
                  title: 'Review & Complete',
                  description: 'Bosses review submissions, provide feedback, and mark tasks as completed.',
                  color: 'bg-teal-600',
                },
              ].map((step, index) => (
                <AnimatedSection key={step.number} variants={fadeUp} custom={index}>
                  <div className="relative text-center group">
                    {/* Number Circle */}
                    <div className="relative z-10 mx-auto w-20 h-20 mb-6">
                      <div className={`w-20 h-20 ${step.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <step.icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md border border-gray-100">
                        <span className="text-sm font-bold text-gray-900">{step.number}</span>
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">{step.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed max-w-xs mx-auto">{step.description}</p>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== MODULES SECTION ==================== */}
      <section id="modules" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-20">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium mb-4">
              Modules
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
              Built for{' '}
              <span className="text-emerald-600">SEO Teams</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              Three integrated modules keep your agency organized from task creation to team communication.
            </p>
          </AnimatedSection>

          <div className="space-y-16">
            {/* Module 1 - Task Management */}
            <AnimatedSection variants={slideInLeft}>
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="order-2 lg:order-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold uppercase tracking-wider mb-4">
                    <ClipboardList className="w-3.5 h-3.5" />
                    Task Management
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                    Assign, Track, and Complete SEO Work
                  </h3>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    Create tasks for audits, keyword research, content optimization, link building, and reporting.
                    Set priorities and due dates, then assign each task to the right employee for clear ownership.
                  </p>
                  <ul className="space-y-3">
                    {['Pending → In Progress → Submitted → Completed', 'Priority levels and due dates', 'File attachments and submission notes', 'Boss review and approval'].map((item) => (
                      <li key={item} className="flex items-center gap-3 text-sm text-gray-700">
                        <div className="w-5 h-5 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="order-1 lg:order-2">
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-8 border border-emerald-100">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-900">Task Status Pipeline</span>
                        <span className="text-xs text-emerald-600 font-medium">4 Stages</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {['Pending', 'In Progress', 'Submitted', 'Done'].map((s, i) => (
                          <div key={s} className="flex-1 text-center">
                            <div className={`h-2 rounded-full mb-1 ${i <= 2 ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                            <span className="text-[9px] text-gray-500">{s}</span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-3 border-t space-y-2">
                        {[
                          { id: 'TSK-0042', title: 'On-page audit', status: 'In Progress' },
                          { id: 'TSK-0041', title: 'Keyword research', status: 'Pending' },
                        ].map((o) => (
                          <div key={o.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50/60">
                            <div className="flex items-center gap-2">
                              <ClipboardList className="w-4 h-4 text-gray-400" />
                              <span className="text-xs font-medium text-gray-900">{o.title}</span>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">{o.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedSection>

            {/* Module 2 - Team Management */}
            <AnimatedSection variants={slideInRight}>
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div>
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { type: 'Bosses', count: '2', icon: Shield, color: 'bg-blue-100 text-blue-600' },
                        { type: 'Employees', count: '16', icon: Users, color: 'bg-emerald-100 text-emerald-600' },
                        { type: 'Pending', count: '3', icon: ClipboardList, color: 'bg-amber-100 text-amber-600' },
                        { type: 'Active', count: '342', icon: TrendingUp, color: 'bg-purple-100 text-purple-600' },
                      ].map((c) => (
                        <div key={c.type} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
                          <div className={`w-10 h-10 ${c.color} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                            <c.icon className="w-5 h-5" />
                          </div>
                          <p className="text-lg font-bold text-gray-900">{c.count}</p>
                          <p className="text-xs text-gray-500">{c.type}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-4">
                    <Users className="w-3.5 h-3.5" />
                    Team Management
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                    Manage Your Growing SEO Team
                  </h3>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    Employees sign up and wait for boss approval before accessing the platform. Bosses can also
                    create pre-approved accounts directly and remove team members when needed.
                  </p>
                  <ul className="space-y-3">
                    {['Public employee registration with approval', 'Boss-only user creation and deletion', 'Role-based dashboards and permissions', 'Profile photos and contact details'].map((item) => (
                      <li key={item} className="flex items-center gap-3 text-sm text-gray-700">
                        <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 className="w-3 h-3 text-blue-600" />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </AnimatedSection>

            {/* Module 3 - Messaging */}
            <AnimatedSection variants={slideInLeft}>
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="order-2 lg:order-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-semibold uppercase tracking-wider mb-4">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Team Messaging
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                    Chat With Files, Right Where Work Happens
                  </h3>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    Built-in direct messaging lets bosses and employees discuss tasks, share documents, and keep
                    all project communication in one place.
                  </p>
                  <ul className="space-y-3">
                    {['1-on-1 direct messages', 'Image and document attachments', 'Unread message counters', 'Conversation list with previews'].map((item) => (
                      <li key={item} className="flex items-center gap-3 text-sm text-gray-700">
                        <div className="w-5 h-5 bg-cyan-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 className="w-3 h-3 text-cyan-600" />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="order-1 lg:order-2">
                  <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-2xl p-8 border border-cyan-100">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-xs font-bold text-emerald-700">B</div>
                        <div className="bg-gray-100 rounded-lg rounded-tl-none px-3 py-2 text-sm text-gray-700">
                          Please share the keyword research draft when ready.
                        </div>
                      </div>
                      <div className="flex items-start gap-3 flex-row-reverse">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-700">E</div>
                        <div className="bg-emerald-100 rounded-lg rounded-tr-none px-3 py-2 text-sm text-gray-700">
                          Uploaded the report to the task. Let me know if you need changes.
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 border border-gray-100">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <span className="text-xs text-gray-600">keyword_research_q3.pdf</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* ==================== STATS SECTION ==================== */}
      <section id="stats" className="py-24 bg-gray-900 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <AnimatedSection className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium mb-4">
              Impact
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
              Built for Scale
            </h2>
            <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
              A platform designed to grow with your SEO agency.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: 4, suffix: '', label: 'Task Status Stages', icon: ClipboardList },
              { value: 2, suffix: '', label: 'Team Roles', icon: Shield },
              { value: 99, suffix: '%', label: 'Task Visibility', icon: LineChart },
              { value: 1, suffix: '', label: 'Unified Inbox', icon: MessageSquare },
            ].map((stat, index) => (
              <AnimatedSection key={stat.label} variants={fadeUp} custom={index}>
                <div className="text-center group">
                  <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-emerald-500/20 transition-colors">
                    <stat.icon className="w-7 h-7 text-emerald-400" />
                  </div>
                  <p className="text-4xl sm:text-5xl font-bold text-white mb-2">
                    <CountUp end={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-gray-400 text-sm">{stat.label}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CTA SECTION ==================== */}
      <section className="py-24 bg-gradient-to-br from-emerald-600 to-teal-700 relative overflow-hidden">
        {/* Decorative */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-32 -right-32 w-96 h-96 border-[40px] border-white/5 rounded-full"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-32 -left-32 w-80 h-80 border-[30px] border-white/5 rounded-full"
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <AnimatedSection>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
              Ready to Streamline Your SEO Team?
            </h2>
            <p className="text-emerald-100 text-lg mb-10 max-w-2xl mx-auto">
              Join SEO agencies managing tasks and teams with clarity. 
              Start free today — no credit card required.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button
                  size="lg"
                  className="px-8 bg-white text-emerald-700 hover:bg-gray-100 shadow-xl transition-all text-base font-semibold"
                >
                  Get Started Free
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="px-8 bg-transparent text-white border-white/40 hover:bg-white/10 hover:border-white transition-all text-base"
                >
                  Sign In to Your Account
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="bg-gray-950 text-gray-400 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div>
              <Link href="/" className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl text-white tracking-tight">
                  SEO<span className="text-emerald-500">Team</span>
                </span>
              </Link>
              <p className="text-sm leading-relaxed">
                A focused CRM for SEO agencies. Manage tasks, team members, and real-time communication in one place.
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#features" className="hover:text-emerald-400 transition-colors">Features</a></li>
                <li><a href="#workflow" className="hover:text-emerald-400 transition-colors">Workflow</a></li>
                <li><a href="#modules" className="hover:text-emerald-400 transition-colors">Modules</a></li>
                <li><a href="#stats" className="hover:text-emerald-400 transition-colors">Impact</a></li>
              </ul>
            </div>

            {/* Modules */}
            <div>
              <h4 className="text-white font-semibold mb-4">Modules</h4>
              <ul className="space-y-2.5 text-sm">
                <li><span className="hover:text-emerald-400 transition-colors cursor-default">Task Management</span></li>
                <li><span className="hover:text-emerald-400 transition-colors cursor-default">Team Management</span></li>
                <li><span className="hover:text-emerald-400 transition-colors cursor-default">Team Messaging</span></li>
                <li><span className="hover:text-emerald-400 transition-colors cursor-default">Role-Based Access</span></li>
                <li><span className="hover:text-emerald-400 transition-colors cursor-default">File Submissions</span></li>
              </ul>
            </div>

            {/* Account */}
            <div>
              <h4 className="text-white font-semibold mb-4">Account</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link href="/login" className="hover:text-emerald-400 transition-colors">Sign In</Link></li>
                <li><Link href="/register" className="hover:text-emerald-400 transition-colors">Get Started</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm">
              © {new Date().getFullYear()} SEO Team CRM. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <span className="hover:text-emerald-400 transition-colors cursor-default">Privacy Policy</span>
              <span className="hover:text-emerald-400 transition-colors cursor-default">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
