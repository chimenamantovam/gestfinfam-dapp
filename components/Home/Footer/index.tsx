const Footer = () => {
    return (
        <footer className="pt-10 md:pt-10 lg:pt-10">
            <div>
                {/* Linha divisória */}
                <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D2D8E183] to-transparent" />

                {/* Texto centralizado */}
                <div className="flex items-center justify-center py-8">
                    <p className="text-center text-base text-body-color">
                        &copy; 2026 Gestfinfam
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;