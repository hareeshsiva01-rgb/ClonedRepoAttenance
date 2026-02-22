import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { ArrowLeft, CheckCircle, Mail, KeyRound, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export function ForgotPassword() {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOTP = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setStep('otp');
      setIsLoading(false);
    }, 1000);
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      navigate('/reset-password');
    }, 1000);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left Side - Form */}
      <div className="flex items-center justify-center p-8 lg:p-12 relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl"></div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md space-y-8 relative z-10"
        >
          <div>
            <Link to="/login" className="mb-8 inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Back to Login
            </Link>

            <div className="space-y-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-amber-500/20 flex items-center justify-center text-primary mb-4">
                {step === 'email' ? <Mail className="w-6 h-6" /> : <KeyRound className="w-6 h-6" />}
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                {step === 'email' ? 'Forgot Password?' : 'Verify Code'}
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {step === 'email'
                  ? 'Enter your email address and we\'ll send you a verification code to reset your password.'
                  : `We've sent a 6-digit verification code to ${email}`
                }
              </p>
            </div>
          </div>

          <div className="mt-8">
            {step === 'email' ? (
              <form onSubmit={handleSendOTP} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium ml-1">Email Address</Label>
                  <div className="relative group">
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-4 h-12 bg-white/50 backdrop-blur-sm border-slate-200 focus:border-primary/50 transition-all duration-300"
                      required
                    />
                    {email.includes('@') && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-3 top-3.5 text-green-500"
                      >
                        <CheckCircle size={18} />
                      </motion.div>
                    )}
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300"
                >
                  {isLoading ? <Loader2 className="animate-spin" /> : 'Send Verification Code'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-sm font-medium ml-1">Verification Code</Label>
                  <div className="flex justify-center">
                    <Input
                      type="text"
                      maxLength={6}
                      placeholder="123456"
                      className="text-center text-2xl tracking-[0.5em] font-mono h-14 w-full max-w-[300px] bg-white/50 backdrop-blur-sm border-slate-200 focus:border-primary/50 transition-all duration-300"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      autoFocus
                    />
                  </div>
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoading(true);
                      setTimeout(() => setIsLoading(false), 2000); // Mock resend
                    }}
                    className="text-sm font-medium text-primary hover:text-amber-600 transition-colors"
                  >
                    Didn't receive the code? Resend
                  </button>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300"
                >
                  {isLoading ? <Loader2 className="animate-spin" /> : 'Verify & Continue'}
                </Button>
              </form>
            )}
          </div>
        </motion.div>
      </div>

      {/* Right Side - Visuals */}
      <div className="hidden lg:block relative p-4 bg-[#020617] overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2629&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-[#020617]/40"></div>

        <div className="absolute inset-0 flex flex-col justify-end p-12 z-10 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-md"
          >
            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 text-2xl">
              🔒
            </div>
            <h3 className="text-3xl font-bold mb-4">Enterprise-grade Security</h3>
            <p className="text-white/60 text-lg leading-relaxed">
              Your data security is our top priority. We use industry-standard encryption to verify your identity and protect your account.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
