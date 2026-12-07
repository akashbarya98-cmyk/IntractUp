'use client';

import React from 'react';
import {
  ArrowUpRight,
  Building2,
  Calculator,
  Instagram,
  Linkedin,
  LogIn,
  MessageCircle,
  Youtube,
} from 'lucide-react';
import { buildWhatsAppHref, RegistrationTarget } from '@/lib/interactup-data';
import type { StudioTabId } from '@/components/skill-studio/SkillStudioSection';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onJumpToStudioTab: (tab: StudioTabId) => void;
  onEnterImmersion: (targetSectionId?: string) => void;
  onOpenRegistration: (target: RegistrationTarget) => void;
  onOpenTeamLogin: () => void;
}

const SOCIAL_LINKS = [
  {
    label: 'InteractUp on Instagram',
    href: 'https://www.instagram.com/interactup.in/',
    icon: Instagram,
  },
  {
    label: 'InteractUp on LinkedIn',
    href: 'https://www.linkedin.com/company/interactup/',
    icon: Linkedin,
  },
  {
    label: 'InteractUp on YouTube',
    href: 'https://www.youtube.com/@interactup',
    icon: Youtube,
  },
  {
    label: 'InteractUp Official WhatsApp',
    href: buildWhatsAppHref(
      'Hi InteractUp Team! I discovered the platform and would love to join the Official Student Community.'
    ),
    icon: MessageCircle,
  },
];

export function Footer({
  onNavigateSection,
  onJumpToStudioTab,
  onEnterImmersion,
  onOpenRegistration,
  onOpenTeamLogin,
}: FooterProps) {
  return (
    <footer className="relative bg-white/82 pb-20 pt-16 dark:bg-[#08080E]/82 sm:pb-16 sm:pt-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-900/12 to-transparent dark:via-white/[0.12]"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group inline-flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
            >
              <span className="btn-primary-specular flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-white transition-transform duration-200 group-hover:scale-105">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-950 dark:text-white">
                Interact
                <span className="text-[#7C3AED] dark:text-[#06B6D4]">Up</span>
              </span>
            </button>

            <p className="font-display mt-4 text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Practical Learning. Real-World Exposure. Personal Growth.
            </p>

            <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
              India&apos;s 100% free student leadership, public speaking, mental
              wellness, and startup builder community—plus executive New Delhi
              University Immersions for colleges nationwide.
            </p>

            {/* Social Links */}
            <div className="mt-5 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-900/12 bg-slate-50 text-slate-700 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#7C3AED]/50 hover:bg-[#7C3AED] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:border-white/10 dark:bg-[#111116] dark:text-slate-300 dark:hover:border-[#06B6D4]/60 dark:hover:bg-[#06B6D4] dark:hover:text-slate-950"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Column 1: Programs & Skill Studio */}
          <div className="lg:col-span-3">
            <h3 className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Programs &amp; Skill Studio
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-[#A1A1AA]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('programs')}
                  className="transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  Our Growth Promise
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('competitions')}
                  className="transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  Active Competitions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToStudioTab('speaker-booth')}
                  className="transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  30s Speaker Booth
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToStudioTab('streak-arena')}
                  className="transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  Certificate Streak Arena
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToStudioTab('linkedin-builder')}
                  className="transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  Viral LinkedIn Builder
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Community & Governance */}
          <div className="lg:col-span-3">
            <h3 className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Community &amp; Governance
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-[#A1A1AA]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('find-your-circle')}
                  className="transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  Find Your Perfect Circle
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('gallery')}
                  className="transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  Live Experience Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('live-hub')}
                  className="transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  Live Hub &amp; Startup Launchpad
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('core-committee')}
                  className="transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  National Core Committee (2026–27)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTeamLogin}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Core Committee Team Login</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Institutional & Direct Connect */}
          <div className="lg:col-span-2">
            <h3 className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Institutional
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-[#A1A1AA]">
              <li>
                <button
                  type="button"
                  onClick={() => onEnterImmersion()}
                  className="inline-flex items-center gap-1.5 text-left font-medium text-amber-700 transition-colors hover:text-amber-600 dark:text-amber-300 dark:hover:text-amber-200"
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  <span>University Immersion</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onEnterImmersion('immersion-budget-estimator')
                  }
                  className="inline-flex items-center gap-1.5 text-left transition-colors hover:text-[#6D28D9] dark:hover:text-[#67E8F9]"
                >
                  <Calculator className="h-3.5 w-3.5 shrink-0" />
                  <span>Cohort Budget Estimator</span>
                </button>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onOpenRegistration({
                      id: 'footer-whatsapp',
                      title: 'InteractUp Official WhatsApp Community',
                      category: 'community',
                      subtitle:
                        'Join 5,000+ student builders across 45+ colleges',
                      defaultNote:
                        'Requesting Official WhatsApp Community invite',
                    })
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#7C3AED]/35 bg-[#7C3AED]/10 px-3.5 py-1.5 text-xs font-semibold text-[#6D28D9] transition-colors hover:bg-[#7C3AED] hover:text-white dark:border-[#06B6D4]/35 dark:bg-[#06B6D4]/12 dark:text-[#67E8F9] dark:hover:bg-[#06B6D4] dark:hover:text-slate-950"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Join Official WhatsApp</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Location Bar */}
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-slate-900/10 pt-6 text-xs text-slate-600 dark:border-white/[0.08] dark:text-[#A1A1AA] sm:flex-row sm:items-center">
          <p>
            © 2026 InteractUp India. All rights reserved.
          </p>
          <p className="font-mono-tabular">
            New Delhi · Pan-India Student Chapters · 100% Free Forever
          </p>
        </div>
      </div>
    </footer>
  );
}
