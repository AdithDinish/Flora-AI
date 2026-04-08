import React from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  React.useEffect(() => {
    // Full animation (~700ms) + 1 second to read the text
    const timer = setTimeout(onComplete, 1700);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 flex items-center justify-center overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-emerald-400/30 rounded-full blur-3xl animate-blob" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-teal-400/30 rounded-full blur-3xl animate-blob animation-delay-200" />
        <div className="absolute top-1/4 right-1/4 w-1/2 h-1/2 bg-green-300/20 rounded-full blur-2xl animate-blob animation-delay-400" />
      </div>
      
      {/* Logo text with fluid animation */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="flex items-center gap-1 overflow-hidden">
          {'FloraGuide'.split('').map((char, index) => (
            <span
              key={index}
              className="text-5xl md:text-7xl font-bold text-white animate-fluid-char"
              style={{
                animationDelay: `${index * 30}ms`,
              }}
            >
              {char}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <div className="w-8 h-0.5 bg-white/50 rounded-full" />
          <span className="text-white/80 text-sm tracking-widest uppercase">AI Plant Care</span>
          <div className="w-8 h-0.5 bg-white/50 rounded-full" />
        </div>
      </div>

      {/* Inline styles for animations */}
      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -30px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(30px, 10px) scale(1.05); }
        }
        
        @keyframes fluid-char {
          0% { 
            opacity: 0; 
            transform: translateY(40px) scale(0.5);
            filter: blur(10px);
          }
          50% {
            opacity: 1;
            transform: translateY(-5px) scale(1.1);
            filter: blur(0);
          }
          100% { 
            opacity: 1; 
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }
        
        @keyframes fade-in-up {
          0% { 
            opacity: 0; 
            transform: translateY(20px);
          }
          100% { 
            opacity: 1; 
            transform: translateY(0);
          }
        }
        
        .animate-blob {
          animation: blob 4s ease-in-out infinite;
        }
        
        .animation-delay-200 {
          animation-delay: 200ms;
        }
        
        .animation-delay-400 {
          animation-delay: 400ms;
        }
        
        .animate-fluid-char {
          animation: fluid-char 0.4s ease-out forwards;
          opacity: 0;
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
};
