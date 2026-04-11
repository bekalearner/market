'use client';
import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  imageMobile?: string;
  linkUrl?: string;
  buttonText?: string;
}

export function HeroSlider({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => setCurrent((c) => (c + 1) % banners.length), [banners.length]);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + banners.length) % banners.length), [banners.length]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(next, 5000);
    return () => clearInterval(interval);
  }, [next, banners.length]);

  if (!banners.length) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div className="relative h-[200px] sm:h-[300px] md:h-[400px]">
        {banners.map((banner, i) => (
          <div key={banner.id} className={cn('absolute inset-0 transition-opacity duration-500', i === current ? 'opacity-100' : 'opacity-0 pointer-events-none')}>
            {/* Desktop image */}
            <Image src={banner.imageUrl} alt={banner.title} fill className={cn('object-cover', banner.imageMobile && 'hidden sm:block')} sizes="1280px" priority={i === 0} />
            {/* Mobile image */}
            {banner.imageMobile && <Image src={banner.imageMobile} alt={banner.title} fill className="object-cover sm:hidden" sizes="100vw" priority={i === 0} />}
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="p-6 sm:p-10 max-w-lg text-white">
                <h2 className="text-xl sm:text-3xl md:text-4xl font-bold mb-2 drop-shadow-lg">{banner.title}</h2>
                {banner.subtitle && <p className="text-sm sm:text-lg opacity-90 mb-4 drop-shadow">{banner.subtitle}</p>}
                {banner.linkUrl && (
                  <Link href={banner.linkUrl} className="inline-block rounded-lg bg-surface px-6 py-2.5 text-sm font-medium text-dark hover:bg-gray-100 transition-colors">
                    {banner.buttonText || 'Смотреть'}
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {banners.length > 1 && (
        <>
          <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-surface/20 backdrop-blur-sm p-2 text-white hover:bg-surface/30 transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-surface/20 backdrop-blur-sm p-2 text-white hover:bg-surface/30 transition-colors">
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)} className={cn('h-2 rounded-full transition-all', i === current ? 'w-6 bg-surface' : 'w-2 bg-surface/50')} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
