import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Eye, EyeOff, CheckCircle, Lock, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    }, 1500);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[20%] right-[30%] w-96 h-96 bg-green-500/10 rounded-full blur-3xl"></div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 text-center border border-white/50 relative z-10"
        >
          <motion. div
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: [0, 10, -10, 0] }}
            transition={  { type: "spring", duration: 0.6 }}
            className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 shadow-green-200/50 shadow-lg"
          >
            <CheckCircle className="w-12 h-12 text-green-600" />
          </motion.div>
          <h2 className="text-3xl font-bold text-foreground mb-4">Password Updated!</h2>
          <p className="text-muted-foreground text-lg mb-8">Your password has been securely reset. Redirecting you to login...</p>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2 }}
              className="h-full bg-green-500"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left Side - Form */}
      <div className="flex items-center justify-center p-8 lg:p-12 relative overflow-hidden">

        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl"></div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-8 relative z-10"
        >
          <div>
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-amber-500/20 flex items-center justify-center text-primary mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Create new password</h1>
            <p className="text-muted-foreground text-lg mt-2">
              Your new password must be different from previously used passwords.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium ml-1">New Password</Label>
                <div className="relative group">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-4 pr-10 h-12 bg-white/50 backdrop-blur-sm border-slate-200 focus:border-primary/50 transition-all duration-300"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="text-sm font-medium ml-1">Confirm New Password</Label>
                <div className="relative group">
                  <Input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-4 h-12 bg-white/50 backdrop-blur-sm border-slate-200 focus:border-primary/50 transition-all duration-300"
                    required
                  />
                </div>
              </div>

              <div className="p-5 bg-slate-50/80 rounded-2xl border border-slate-100">
                <p className="text-xs font-bold text-foreground mb-3 uppercase tracking-wider">Password requirements</p>
                <ul className="space-y-2">
                  {[
                    "At least 8 characters",
                    "One uppercase letter",
                    "One number",
                    "One special character"
                  ].map((req, i) => (
                    <li key={i} className="flex items-center text-xs text-muted-foreground">
                      <div className={`w-1.5 h-1.5 rounded-full mr-2 ${password.length > 0 ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : 'Reset Password'}
            </Button>
          </form>
        </motion.div>
      </div>

      {/* Right Side - Visuals */}
      <div className="hidden lg:block relative p-4 bg-[#020617] overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-[#020617]/40"></div>

        <div className="absolute inset-0 flex flex-col justify-end p-12 z-10 text-white">
          <h3 className="text-3xl font-bold mb-2">Secure Access</h3>
          <p className="text-white/60">Restoring access to your workspace securely.</p>
        </div>
      </div>
    </div>
  );
}
