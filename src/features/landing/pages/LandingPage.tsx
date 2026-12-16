import Header from '../components/Header';
import Footer from '../components/Footer';
import HeroSection from '../sections/HeroSection';
import ProductSection from '../sections/ProductSection';
import SuccessSection from '../sections/SuccessSection';

interface LandingPageProps {
  onStartExperience: () => void;
  onWorldReady: () => void;
  onWorldError: (error: Error) => void;
}

export default function LandingPage({ onStartExperience, onWorldReady, onWorldError }: LandingPageProps) {
  return (
    <>
      <Header />
      <main>
        <HeroSection
          onStartExperience={onStartExperience}
          onWorldReady={onWorldReady}
          onWorldError={onWorldError}
        />
        <ProductSection />
        <SuccessSection />
      </main>
      <Footer />
    </>
  );
}
