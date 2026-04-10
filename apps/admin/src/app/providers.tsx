'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ThemeProvider } from 'next-themes';
import { useState } from 'react';
import { Toaster, toast } from 'sonner';
import { TooltipProvider } from '@/shared/ui/shadcn/tooltip';
import { DynamicDialogProvider } from '@/shared/ui/feedback';

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,       // Data considered fresh for 30s
        gcTime: 5 * 60 * 1000,      // Garbage collect after 5min unused
        retry: 1,                    // Retry failed requests once
        refetchOnWindowFocus: false, // Don't refetch on tab focus
      },
      mutations: {
        onError: (error: unknown) => {
          const msg = error instanceof Error ? error.message : 'Произошла ошибка';
          const axiosMsg = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
          toast.error(axiosMsg || msg);
        },
      },
    },
  });
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(makeQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <TooltipProvider>
          <DynamicDialogProvider>
            {children}
          </DynamicDialogProvider>
        </TooltipProvider>
        <Toaster position="top-right" richColors />
      </ThemeProvider>
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />}
    </QueryClientProvider>
  );
}
