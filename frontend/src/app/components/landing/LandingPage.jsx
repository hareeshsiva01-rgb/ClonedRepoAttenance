import React, { useEffect } from 'react';
import { motion, useAnimation } from 'motion/react';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent } from '@/app/components/ui/card';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Smartphone, ShieldCheck, Zap, BarChart3, Users, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';

export function LandingPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isScrolled, setIsScrolled] = React.useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const fadeInUp = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
    };

    const staggerContainer = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2
            }
        }
    };

    const features = [
        {
            title: "Hassle Free",
            description: "For users, scan with ease from your mobile to mark attendance instantly.",
            icon: <Zap className="w-6 h-6 text-emerald-500" />,
            color: "bg-emerald-500/10 border-emerald-500/20"
        },
        {
            title: "Easy to Manage",
            description: "Admins can easily manage user information and reports at the click of a button.",
            icon: <ShieldCheck className="w-6 h-6 text-blue-500" />,
            color: "bg-blue-500/10 border-blue-500/20"
        },
        {
            title: "Real-time Analytics",
            description: "Get detailed insights into attendance patterns with comprehensive dashboards.",
            icon: <BarChart3 className="w-6 h-6 text-purple-500" />,
            color: "bg-purple-500/10 border-purple-500/20"
        }
    ];

    return (
        <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/20">

            {/* Navbar */}
            <motion.nav
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-background/80 backdrop-blur-md shadow-md border-b border-border/50' : 'bg-transparent py-4'}`}
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                            <LayoutDashboard className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">Presentia</span>
                    </div>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-8">
                        {['Home', 'Features', 'About'].map((item) => (
                            <a key={item} href={`#${item.toLowerCase()}`} className="text-muted-foreground hover:text-primary transition-colors font-medium">
                                {item}
                            </a>
                        ))}
                        <Button
                            onClick={() => navigate(user ? '/dashboard' : '/login')}
                            className="shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300 px-8 h-11 text-base"
                        >
                            {user ? 'Go to Dashboard' : 'Login'}
                        </Button>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button className="md:hidden p-2 text-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        {mobileMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="md:hidden bg-background border-b border-border p-4 shadow-xl"
                    >
                        <div className="flex flex-col gap-4">
                            {['Home', 'Features', 'About'].map((item) => (
                                <a key={item} href={`#${item.toLowerCase()}`} className="text-foreground hover:text-primary py-2 font-medium" onClick={() => setMobileMenuOpen(false)}>
                                    {item}
                                </a>
                            ))}
                            <Button onClick={() => navigate(user ? '/dashboard' : '/login')} className="w-full">
                                {user ? 'Dashboard' : 'Login'}
                            </Button>
                        </div>
                    </motion.div>
                )}
            </motion.nav>

            {/* Hero Section */}
            <section id="home" className="pt-32 pb-20 lg:pt-48 lg:pb-32 relative overflow-hidden">
                {/* Background Elements */}
                <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

                <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="visible"
                        className="space-y-8 relative z-10"
                    >
                        <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border backdrop-blur-sm">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                            </span>
                            <span className="text-sm font-medium text-muted-foreground">Version 2.0 Now Live</span>
                        </motion.div>

                        <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-bold leading-tight">
                            Smart Attendance <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">Management</span>
                        </motion.h1>

                        <motion.p variants={fadeInUp} className="text-xl text-muted-foreground max-w-lg">
                            A one-of-a-kind attendance application designed for managing the workforce effectively with QR scanning and real-time tracking.
                        </motion.p>

                        <motion.div variants={fadeInUp} className="flex flex-wrap gap-4">
                            <Button size="lg" className="h-12 px-8 rounded-xl gap-3 text-lg bg-foreground text-background hover:bg-foreground/90">
                                <Smartphone className="w-6 h-6" />
                                Download App
                            </Button>
                            <Button size="lg" variant="outline" className="h-12 px-8 rounded-xl gap-3 text-lg" onClick={() => navigate('/login')}>
                                Get Started <ChevronRight className="w-5 h-5" />
                            </Button>
                        </motion.div>

                        <motion.div variants={fadeInUp} className="pt-8 flex items-center gap-8 text-muted-foreground">
                            <div>
                                <p className="text-3xl font-bold text-foreground">10k+</p>
                                <p className="text-sm">Active Users</p>
                            </div>
                            <div className="w-px h-10 bg-border"></div>
                            <div>
                                <p className="text-3xl font-bold text-foreground">99.9%</p>
                                <p className="text-sm">Uptime</p>
                            </div>
                        </motion.div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative lg:h-[600px] flex items-center justify-center"
                    >
                        {/* Abstract Hero Visualization */}
                        <div className="relative w-full h-full max-w-md mx-auto perspective-1000">
                            <motion.div
                                animate={{ rotateY: [-5, 5, -5], rotateX: [5, -5, 5] }}
                                transition={{ duration: 10, repeat: Infinity, active: "linear" }}
                                className="w-full h-[500px] bg-gradient-to-br from-card to-background border border-border shadow-2xl rounded-[3rem] p-4 relative z-20 flex flex-col overflow-hidden"
                            >
                                {/* Mock Phone UI */}
                                <div className="w-32 h-6 bg-black rounded-b-xl mx-auto absolute top-0 left-0 right-0 z-30"></div>
                                <div className="flex-1 bg-secondary/30 rounded-[2.5rem] overflow-hidden relative">
                                    <div className="absolute top-0 left-0 right-0 h-40 bg-primary/10 rounded-b-[50%] -mt-10"></div>

                                    <div className="p-6 relative z-10 pt-16 space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="h-2 w-20 bg-foreground/10 rounded mb-2"></div>
                                                <div className="h-4 w-32 bg-foreground/20 rounded"></div>
                                            </div>
                                            <div className="h-10 w-10 text-primary-foreground bg-primary rounded-full flex items-center justify-center">
                                                <Users className="w-5 h-5" />
                                            </div>
                                        </div>

                                        <div className="p-4 bg-background rounded-2xl shadow-sm border border-border/50 space-y-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-xs font-semibold text-muted-foreground">Attendance</span>
                                                <span className="text-xs font-bold text-emerald-500">Present</span>
                                            </div>
                                            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                                <div className="h-full w-[75%] bg-primary rounded-full"></div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="aspect-square bg-blue-500/10 rounded-2xl flex flex-col items-center justify-center text-blue-600 gap-2">
                                                <Zap className="w-6 h-6" />
                                                <span className="text-xs font-semibold">Quick Scan</span>
                                            </div>
                                            <div className="aspect-square bg-purple-500/10 rounded-2xl flex flex-col items-center justify-center text-purple-600 gap-2">
                                                <BarChart3 className="w-6 h-6" />
                                                <span className="text-xs font-semibold">Reports</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Decorative Elements behind phone */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[80%] bg-gradient-to-tr from-primary/30 to-purple-500/30 rounded-full blur-3xl -z-10"></div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 bg-secondary/20">
                <div className="container mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center max-w-2xl mx-auto mb-16"
                    >
                        <h2 className="text-3xl font-bold mb-4">Why Choose Presentia?</h2>
                        <p className="text-muted-foreground">Discover features that make attendance management effortless and efficient for everyone.</p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <Card className="h-full border-border/50 hover:border-primary/50 transition-colors shadow-sm hover:shadow-lg">
                                    <CardContent className="p-8 space-y-4">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${feature.color} border`}>
                                            {feature.icon}
                                        </div>
                                        <h3 className="text-xl font-bold">{feature.title}</h3>
                                        <p className="text-muted-foreground leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Discover / CTA Section */}
            <section className="py-20 relative overflow-hidden">
                <div className="container mx-auto px-6">
                    <div className="bg-primary rounded-3xl p-8 md:p-16 relative overflow-hidden text-primary-foreground shadow-2xl">
                        <div className="absolute top-0 right-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/20 rounded-full blur-3xl"></div>

                        <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
                            <div className="space-y-6">
                                <h2 className="text-3xl md:text-5xl font-bold leading-tight">
                                    Discover New Ways to <br />
                                    <span className="text-background bg-foreground px-2 rounded-lg">Manage Attendance</span>
                                </h2>
                                <p className="text-primary-foreground/80 md:text-lg max-w-md">
                                    Join thousands of organizations transforming their workforce management with Presentia.
                                </p>
                                <Button size="lg" variant="secondary" className="h-12 px-8 font-semibold shadow-lg" onClick={() => navigate('/signup')}>
                                    Get Started Now
                                </Button>
                            </div>
                            <div className="hidden md:flex justify-end">
                                <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 transform rotate-3 hover:rotate-0 transition-transform duration-500">
                                    <div className="w-64 h-64 border-4 border-white/30 rounded-xl flex items-center justify-center relative bg-white">
                                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://kai-app.com`} alt="QR Code" className="opacity-90" />
                                    </div>
                                    <p className="text-center mt-4 font-medium">Scan to Download</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-background border-t border-border py-12">
                <div className="container mx-auto px-6">
                    <div className="grid md:grid-cols-4 gap-8 mb-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                    <LayoutDashboard className="w-5 h-5 text-primary-foreground" />
                                </div>
                                <span className="text-xl font-bold">Presentia</span>
                            </div>
                            <p className="text-sm text-muted-foreground">Empowering organizations with smart attendance solutions.</p>
                        </div>

                        <div>
                            <h4 className="font-bold mb-4">Product</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#" className="hover:text-primary">Features</a></li>
                                <li><a href="#" className="hover:text-primary">Pricing</a></li>
                                <li><a href="#" className="hover:text-primary">Download</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-bold mb-4">Company</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#" className="hover:text-primary">About Us</a></li>
                                <li><a href="#" className="hover:text-primary">Careers</a></li>
                                <li><a href="#" className="hover:text-primary">Contact</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-bold mb-4">Legal</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
                                <li><a href="#" className="hover:text-primary">Terms of Service</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
                        &copy; {new Date().getFullYear()} Presentia Attendance App. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
