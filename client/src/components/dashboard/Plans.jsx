import React from 'react';
import { motion } from 'framer-motion';
import { Check, Zap, Shield, Crown, Star, ArrowRight } from 'lucide-react';

const PlanCard = ({ title, price, description, features, icon: Icon, color, isPopular }) => {
    return (
        <motion.div
            whileHover={{ y: -10 }}
            className={`relative p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border ${isPopular ? 'border-blue-500 shadow-2xl shadow-blue-500/10' : 'border-slate-100 dark:border-slate-800'} transition-all group`}
        >
            {isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/30">
                    Most Popular
                </div>
            )}

            <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                <Icon className="w-7 h-7 text-white" />
            </div>

            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2 tracking-tight">{title}</h3>
            <p className="text-slate-400 dark:text-slate-500 text-sm font-medium mb-6 leading-relaxed">{description}</p>
            <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-black text-slate-900 dark:text-slate-100">${price}</span>
                <span className="text-slate-400 font-bold text-sm">/month</span>
            </div>

            <div className="space-y-4 mb-10">
                {features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                            <Check size={12} className="text-blue-600" />
                        </div>
                        <span className="text-[13px] font-semibold text-slate-600 dark:text-slate-400">{feature}</span>
                    </div>
                ))}
            </div>

            <button className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 group/btn ${isPopular ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-500/20' : 'bg-slate-900 dark:bg-white dark:text-slate-900 text-white hover:bg-slate-800'}`}>
                Upgrade Now <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
            </button>
        </motion.div>
    );
};

const Plans = () => {
    const plans = [
        {
            title: "Starter",
            price: "0",
            description: "Perfect for students and individuals just getting started with secure cloud storage.",
            icon: Star,
            color: "bg-slate-400",
            features: [
                "10GB Secure Storage",
                "Basic File Sharing",
                "Mobile App Access",
                "Standard Encryption",
                "Community Support"
            ]
        },
        {
            title: "Pro Cloud",
            price: "12",
            description: "Built for creators and small teams who need more power and collaboration features.",
            icon: Zap,
            color: "bg-blue-600",
            isPopular: true,
            features: [
                "2TB SSD Storage",
                "Advanced Permissions",
                "Priority Bandwidth",
                "Version History (30 days)",
                "24/7 Priority Support",
                "Custom Branding"
            ]
        },
        {
            title: "Enterprise",
            price: "49",
            description: "Maximum security and unlimited possibilities for large scale organizations.",
            icon: Crown,
            color: "bg-indigo-600",
            features: [
                "Unlimited Storage",
                "Custom API Access",
                "SSO & SAML Integration",
                "Audit Logs",
                "Dedicated Manager",
                "Quantum-Safe Encryption"
            ]
        }
    ];

    return (
        <div className="max-w-6xl mx-auto py-10">
            <div className="text-center mb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <span className="px-4 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] mb-4 inline-block">
                        Flexible Pricing
                    </span>
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-slate-100 mb-6 tracking-tighter">Choose your cloud power.</h1>
                    <p className="max-w-2xl mx-auto text-slate-500 dark:text-slate-400 text-lg font-medium leading-relaxed">
                        Whether you're storing family photos or managing an enterprise, we have a plan that scales with you.
                    </p>
                </motion.div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {plans.map((plan, i) => (
                    <motion.div
                        key={plan.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <PlanCard {...plan} />
                    </motion.div>
                ))}
            </div>

            <div className="mt-20 p-10 rounded-[3rem] bg-slate-900 text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-[100px]" />
                <div className="relative z-10">
                    <h2 className="text-2xl font-black mb-2 tracking-tight">Need a custom solution?</h2>
                    <p className="text-slate-400 font-medium">Contact our team for personalized storage quotes and enterprise infrastructure setup.</p>
                </div>
                <button className="relative z-10 shrink-0 bg-white text-slate-900 px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-50 transition-all active:scale-95">
                    Contact Sales
                </button>
            </div>
        </div>
    );
};

export default Plans;