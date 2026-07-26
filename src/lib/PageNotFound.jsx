import { useLocation, useNavigate } from 'react-router-dom';
import { Radio, Construction, ArrowLeft } from 'lucide-react';

export default function PageNotFound() {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center p-6">
            <div className="max-w-lg w-full text-center space-y-8">
                {/* Logo */}
                <div className="flex items-center justify-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center">
                        <Radio className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-lg font-black uppercase tracking-tight text-white">
                        Panther World Network
                    </span>
                </div>

                {/* Icon */}
                <div className="flex items-center justify-center">
                    <div className="w-24 h-24 rounded-2xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center">
                        <Construction className="w-12 h-12 text-yellow-400" />
                    </div>
                </div>

                {/* Text */}
                <div className="space-y-3">
                    <h1 className="text-4xl font-black text-white uppercase tracking-tight">
                        Coming Soon
                    </h1>
                    <p className="text-gray-400 text-lg leading-relaxed">
                        This page is currently under construction. We're working hard to bring it to you soon!
                    </p>
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-blue-600/40 to-transparent" />

                {/* Back button */}
                <button
                    onClick={() => navigate('/')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold uppercase tracking-wide rounded transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Home
                </button>
            </div>
        </div>
    );
}