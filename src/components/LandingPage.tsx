import React, { useState } from 'react';
import { Navbar } from './Navbar';
import { Hero } from './Hero';
import { Features } from './Features';
import { FeatureShowcase } from './FeatureShowcase';
import { Pricing } from './Pricing';
import { Catalog } from './Catalog';
import { Testimonials } from './Testimonials';
import { FAQ } from './FAQ';
import { Footer } from './Footer';
import { WhatsAppFloating } from './WhatsAppFloating';
import { ActivityNotifications } from './ActivityNotifications';
import { CheckoutModal } from './CheckoutModal';

import { useNavigate } from 'react-router-dom';

export const LandingPage = () => {
  const navigate = useNavigate();
  const [checkoutData, setCheckoutData] = useState<{ isOpen: boolean; packageName: string; price: string }>({
    isOpen: false,
    packageName: '',
    price: '',
  });

  const openCheckout = (packageName: string, price: string) => {
    navigate('/onboarding');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-[#FFD700] selection:text-[#0A0A0A]">
      <Navbar />
      <main>
        <Hero onStart={() => navigate('/onboarding')} />
        <Features />
        <FeatureShowcase />
        <Testimonials />
        <Catalog />
        <Pricing onSelect={openCheckout} />
        <FAQ />
      </main>
      <Footer />
      <WhatsAppFloating />
      <ActivityNotifications />
    </div>
  );
};
