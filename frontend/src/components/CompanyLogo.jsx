const CompanyLogo = ({ className = "w-12 h-12", showText = true, textSize = "text-xl" }) => {
    return (
        <div className="flex items-center gap-3">
            {/* Logo Icon */}
            <div className={`${className} bg-gradient-to-br from-sakscode-orange to-orange-600 rounded-lg flex items-center justify-center shadow-lg`}>
                <svg viewBox="0 0 100 100" className="w-3/4 h-3/4 text-white">
                    <path
                        fill="currentColor"
                        d="M50 10 L90 30 L90 70 L50 90 L10 70 L10 30 Z M50 25 L30 35 L30 65 L50 75 L70 65 L70 35 Z"
                    />
                    <circle cx="50" cy="50" r="8" fill="currentColor" />
                </svg>
            </div>

            {/* Company Name */}
            {showText && (
                <div className="flex flex-col">
                    <h1 className={`${textSize} font-black text-sakscode-dark leading-tight tracking-tight`}>
                        SAKSCODE
                    </h1>
                    <p className="text-[10px] font-bold text-gray-500 tracking-[0.2em] uppercase">
                        IT Solutions Pvt Ltd
                    </p>
                </div>
            )}
        </div>
    );
};

export default CompanyLogo;
