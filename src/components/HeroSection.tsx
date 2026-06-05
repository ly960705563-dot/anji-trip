export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* 多层渐变背景 */}
      <div className="absolute inset-0">
        {/* 底层：暖色调宣纸底色 */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#f5f0e8] via-[#ede8d8] to-[#e8e0d0]" />
        
        {/* 中层：朦胧山水色块 */}
        <div 
          className="absolute inset-0 opacity-40"
          style={{
            background: `
              radial-gradient(ellipse 80% 60% at 20% 80%, rgba(90, 138, 90, 0.25) 0%, transparent 70%),
              radial-gradient(ellipse 60% 50% at 80% 70%, rgba(106, 154, 138, 0.2) 0%, transparent 60%),
              radial-gradient(ellipse 50% 40% at 50% 90%, rgba(196, 133, 74, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse 70% 50% at 10% 30%, rgba(90, 138, 90, 0.15) 0%, transparent 60%),
              radial-gradient(ellipse 60% 70% at 90% 20%, rgba(106, 154, 138, 0.12) 0%, transparent 50%)
            `
          }}
        />

        {/* 上层：水墨山水轮廓 */}
        <svg 
          className="absolute inset-0 w-full h-full opacity-[0.08]"
          viewBox="0 0 1440 900" 
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="mountainGrad1" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#5a8a5a" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#8aba8a" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="mountainGrad2" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#6a9a8a" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#9abbaa" stopOpacity="0.15" />
            </linearGradient>
            <linearGradient id="mountainGrad3" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#8a7a6a" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#b8a898" stopOpacity="0.1" />
            </linearGradient>
            <filter id="blur1">
              <feGaussianBlur stdDeviation="2" />
            </filter>
            <filter id="blur2">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <filter id="blur3">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          
          {/* 远山层叠 */}
          <path 
            d="M0 600 Q200 400 400 500 Q600 350 800 450 Q1000 300 1200 400 Q1400 350 1440 380 L1440 900 L0 900 Z" 
            fill="url(#mountainGrad3)"
            filter="url(#blur3)"
          />
          <path 
            d="M0 650 Q150 480 350 550 Q550 420 750 520 Q950 400 1150 480 Q1350 420 1440 450 L1440 900 L0 900 Z" 
            fill="url(#mountainGrad2)"
            filter="url(#blur2)"
          />
          <path 
            d="M0 700 Q180 550 380 600 Q580 500 780 580 Q980 480 1180 550 Q1380 500 1440 520 L1440 900 L0 900 Z" 
            fill="url(#mountainGrad1)"
            filter="url(#blur1)"
          />
          
          {/* 云雾 */}
          <ellipse cx="300" cy="500" rx="200" ry="40" fill="#f5f0e8" opacity="0.4" filter="url(#blur2)" />
          <ellipse cx="800" cy="450" rx="250" ry="50" fill="#f5f0e8" opacity="0.35" filter="url(#blur2)" />
          <ellipse cx="1200" cy="480" rx="180" ry="35" fill="#f5f0e8" opacity="0.3" filter="url(#blur2)" />
          
          {/* 近山 */}
          <path 
            d="M-50 750 Q100 650 250 700 Q400 620 550 680 Q700 600 850 660 Q1000 580 1150 640 Q1300 560 1490 620 L1490 900 L-50 900 Z" 
            fill="rgba(90, 138, 90, 0.15)"
          />
          
          {/* 水面倒影 */}
          <ellipse cx="720" cy="780" rx="600" ry="80" fill="rgba(106, 154, 138, 0.08)" filter="url(#blur2)" />
          <ellipse cx="720" cy="820" rx="500" ry="60" fill="rgba(106, 154, 138, 0.06)" filter="url(#blur2)" />
          
          {/* 飞鸟 */}
          <g opacity="0.3">
            <path d="M400 300 Q410 290 420 300 Q410 295 400 300" fill="none" stroke="#4a4a4a" strokeWidth="1.5" />
            <path d="M430 280 Q440 270 450 280 Q440 275 430 280" fill="none" stroke="#4a4a4a" strokeWidth="1.2" />
            <path d="M380 320 Q390 310 400 320 Q390 315 380 320" fill="none" stroke="#4a4a4a" strokeWidth="1" />
          </g>
          
          {/* 孤舟 */}
          <g opacity="0.15">
            <ellipse cx="900" cy="760" rx="25" ry="6" fill="#4a4a4a" />
            <line x1="900" y1="754" x2="900" y2="735" stroke="#4a4a4a" strokeWidth="1" />
            <path d="M900 735 Q910 745 920 740" fill="none" stroke="#4a4a4a" strokeWidth="0.8" />
          </g>
        </svg>

        {/* 纹理叠加 */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            backgroundSize: '200px 200px'
          }}
        />
      </div>

      {/* 内容 */}
      <div className="relative z-10 text-center px-8 max-w-3xl mx-auto">
        <div className="animate-fadeIn">
          <div className="mb-8">
            <h1 className="font-serif text-7xl md:text-9xl text-ink tracking-wider">
              安吉
            </h1>
            <div className="mt-6 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-ink/30 to-transparent" />
          </div>
          
          <p className="font-serif text-xl md:text-2xl text-ink-light tracking-wide mb-6">
            两日深度游攻略
          </p>
          
          <p className="text-ink-light/60 text-base md:text-lg leading-relaxed max-w-xl mx-auto space-y-1">
            <span>万顷竹海，茶香四溢</span>
            <span className="block">108万亩翠竹在山间翻涌成浪</span>
            <span className="block">共赴一场"安且吉兮"的水墨之约</span>
          </p>
        </div>

        <div className="mt-20 animate-fadeIn" style={{ animationDelay: '0.8s' }}>
          <a 
            href="#trip-overview"
            className="inline-flex flex-col items-center gap-3 text-ink-light/50 hover:text-ink transition-colors duration-300 group"
          >
            <span className="font-serif text-xs tracking-widest uppercase">开始探索</span>
            <svg 
              width="20" 
              height="32" 
              viewBox="0 0 20 32" 
              fill="none" 
              className="animate-float"
            >
              <rect x="1" y="1" width="18" height="30" rx="9" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="10" cy="8" r="2.5" fill="currentColor" className="animate-bounce"/>
            </svg>
          </a>
        </div>
      </div>

      {/* 底部渐变过渡 */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-paper to-transparent" />
    </section>
  );
}
