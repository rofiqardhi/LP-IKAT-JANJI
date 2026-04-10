import React, { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Intro from './sections/Intro';
import { cn } from '../lib/utils';

// Lazy load sections for performance
const Cover = React.lazy(() => import('./sections/Cover'));
const Profile = React.lazy(() => import('./sections/Profile'));
const Gallery = React.lazy(() => import('./sections/Gallery'));
const RSVP = React.lazy(() => import('./sections/RSVP'));
const Quote = React.lazy(() => import('./sections/Quote'));
const Event = React.lazy(() => import('./sections/Event'));
const Countdown = React.lazy(() => import('./sections/Countdown'));
const Closing = React.lazy(() => import('./sections/Closing'));

interface SectionData {
  type: string;
  fields: any;
}

interface InvitationData {
  config?: {
    globalVideo?: string;
    overlayOpacity?: number;
    primaryColor?: string;
    fontSerif?: string;
    fontSans?: string;
  };
  intro?: {
    names?: string;
    photos?: string[];
    title?: string;
    loadingText?: string;
  };
  sections?: SectionData[];
}

interface InvitationEngineProps {
  data?: InvitationData;
}

export const InvitationEngine = ({ data = {} }: InvitationEngineProps) => {
  const {
    config = {},
    intro = {},
    sections = []
  } = data;

  const [showIntro, setShowIntro] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Simulate loading/intro duration
    const timer = setTimeout(() => {
      setShowIntro(false);
      setIsReady(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  const renderSection = (section: SectionData, index: number) => {
    if (!section || !section.type) return null;
    
    const props = { key: `${section.type}-${index}`, data: section.fields || {} };
    
    switch (section.type) {
      case 'cover':
        return <Cover {...props} />;
      case 'profile':
        return <Profile {...props} />;
      case 'gallery':
        return <Gallery {...props} />;
      case 'rsvp':
        return <RSVP {...props} />;
      case 'quote':
        return <Quote {...props} />;
      case 'event':
        return <Event {...props} />;
      case 'countdown':
        return <Countdown {...props} />;
      case 'closing':
        return <Closing {...props} />;
      default:
        return null;
    }
  };

  return (
    <div className="relative min-h-screen bg-black overflow-x-hidden font-sans selection:bg-[#FFD700]/30">
      {/* Global Background Video System */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {config.globalVideo && (
          <div className="absolute inset-0 w-full h-full">
             <iframe
              src={`https://www.youtube.com/embed/${config.globalVideo}?autoplay=1&mute=1&loop=1&playlist=${config.globalVideo}&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1`}
              className="absolute top-1/2 left-1/2 w-[300%] h-[300%] -translate-x-1/2 -translate-y-1/2 object-cover"
              allow="autoplay; encrypted-media"
              title="Background Video"
            />
          </div>
        )}
        {/* Dark Overlay Layer */}
        <div 
          className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" 
          style={{ opacity: config.overlayOpacity ?? 0.6 }}
        />
      </div>

      {/* Intro Loading Screen */}
      <AnimatePresence>
        {showIntro && (
          <Intro data={intro} />
        )}
      </AnimatePresence>

      {/* Main Content Layout (Mobile Canvas) */}
      {isReady && (
        <main className="relative z-10 flex justify-center">
          <div className="w-full max-w-[390px] min-h-screen shadow-2xl bg-transparent">
            <Suspense fallback={null}>
              {sections.map((section, index) => renderSection(section, index))}
            </Suspense>
          </div>
        </main>
      )}

      {/* Global Styles Injection */}
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --primary: ${config.primaryColor || '#FFD700'};
        }
        .font-serif { font-family: ${config.fontSerif || "'Playfair Display', serif"}; }
        .font-sans { font-family: ${config.fontSans || "'Inter', sans-serif"}; }
      `}} />
    </div>
  );
};

export default InvitationEngine;
