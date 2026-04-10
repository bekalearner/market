import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/shared/lib/cn';

interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  imageMobile?: string;
  linkUrl?: string;
}

export function PromoBanners({ banners }: { banners: Banner[] }) {
  if (!banners.length) return null;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {banners.slice(0, 3).map((banner) => (
        <Link key={banner.id} href={banner.linkUrl || '#'} className="relative overflow-hidden rounded-xl aspect-[3/2] group">
          <Image src={banner.imageUrl} alt={banner.title} fill className={cn('object-cover transition-transform group-hover:scale-105', banner.imageMobile && 'hidden sm:block')} sizes="33vw" />
          {banner.imageMobile && <Image src={banner.imageMobile} alt={banner.title} fill className="object-cover transition-transform group-hover:scale-105 sm:hidden" sizes="100vw" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-3 left-3 text-white">
            <h3 className="font-bold text-sm sm:text-base">{banner.title}</h3>
            {banner.subtitle && <p className="text-xs opacity-80">{banner.subtitle}</p>}
          </div>
        </Link>
      ))}
    </section>
  );
}
