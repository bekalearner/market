'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/shared/api/client';
import { authService } from '@/shared/api/auth';
import { Button } from '@/shared/ui/shadcn/button';
import { Input } from '@/shared/ui/shadcn/input';
import { PasswordInput } from '@/shared/ui/shadcn/password-input';
import { Label } from '@/shared/ui/shadcn/label';
import { Card, CardContent, CardHeader } from '@/shared/ui/shadcn/card';
import { Logo } from '@/shared/ui/logo';

const settingsApi = {
  get: () => api.get('/settings').then((r) => r.data.data ?? r.data).catch(() => null),
};

export default function LoginPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<{ storeName?: string; logoUrl?: string } | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { settingsApi.get().then(setSettings); }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await authService.login({ username, password });
      sessionStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      if (data.user?.mustChangePass) {
        sessionStorage.setItem('tempPassword', password);
      }
      router.push('/');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <Logo logoUrl={settings?.logoUrl} storeName={settings?.storeName} />
          </div>
          <p className="text-sm text-muted-foreground">Панель управления</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label>Логин</Label>
              <Input type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Пароль</Label>
              <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Вход...' : 'Войти'}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Забыли пароль? Обратитесь к администратору
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
