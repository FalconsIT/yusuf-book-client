import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import { useSiteContentStore } from '../store/useSiteContentStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function LoginPage() {
  useDocumentTitle('Sign In');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();
  const { addToast } = useToastStore();
  const loginText = useSiteContentStore((state) => state.content.login);
  const brandName = useSiteContentStore((state) => state.content.site.brandName);
  const [email, setEmail] = useState('');

  // Get the path the user was trying to access, default to library
  const from = location.state?.from?.pathname || '/library';

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email) return;

    login(email);
    addToast('Welcome back!', 'success');
    navigate(from, { replace: true });
  };

  return (
    <div className="max-w-md mx-auto mt-12 animate-in fade-in zoom-in-95 duration-500">
      <div className="bg-white border border-brand-border p-8 rounded-xl shadow-sm text-center">
        <img
          src="/logo.jpeg"
          alt={`${brandName} Logo`}
          className="w-16 h-16 object-cover rounded-xl mx-auto mb-6 shadow-sm border border-brand-border"
        />
        <h1 className="text-3xl text-brand-primary mb-2">{loginText.heading}</h1>
        <p className="text-gray-500 mb-8 text-sm">{loginText.subtitle}</p>

        <form onSubmit={handleLogin} className="flex flex-col gap-6 text-left">
          <Input
            label="Email Address"
            type="email"
            required
            placeholder="reader@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" className="w-full">
            {loginText.buttonText}
          </Button>
        </form>

        {loginText.footerNote && (
          <p className="mt-6 text-xs text-gray-400">{loginText.footerNote}</p>
        )}
      </div>
    </div>
  );
}
