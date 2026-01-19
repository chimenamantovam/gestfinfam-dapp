import Image from "next/image";
import SectionTitle from "@/components/Common/SectionTitle";

const HowFunction = () => {
    return (
        <section className="py-16 bg-gray-light md:py-20 lg:py-28">
            <div className="container mx-auto px-4">
                {/* Título centralizado */}
                <div className="w-full text-center">
                    <SectionTitle
                        title="Como funciona na prática?"
                        paragraph=""
                        center
                    />
                </div>

                {/* Conteúdo principal */}
                <div className="mt-12 flex flex-col items-center justify-center gap-12 lg:flex-row lg:gap-20">
                    {/* Coluna da imagem */}
                    <div className="w-full lg:w-1/2 flex justify-center">
                        <div
                            className="wow fadeInUp relative aspect-[25/24] w-full max-w-[420px] lg:max-w-[500px]"
                            data-wow-delay=".15s"
                        >
                            <Image
                                src="/images/how/how-image-2.svg"
                                alt="como funciona"
                                fill
                                className="drop-shadow-three object-contain"
                            />
                        </div>
                    </div>

                    {/* Coluna do texto */}
                    <div className="w-full lg:w-1/2 max-w-[520px]">
                        <div className="wow fadeInUp" data-wow-delay=".2s">
                            <div className="mb-7">
                                <h3 className="mb-4 text-xl font-bold text-black sm:text-2xl">
                                    1. Adicione membros e permissões
                                </h3>
                                <p className="text-base font-medium leading-relaxed text-body-color sm:text-lg">
                                    Cada pessoa recebe seu papel com autonomia controlada.
                                </p>
                            </div>

                            <div className="mb-7">
                                <h3 className="mb-4 text-xl font-bold text-black sm:text-2xl">
                                    2. Crie categorias de gastos
                                </h3>
                                <p className="text-base font-medium leading-relaxed text-body-color sm:text-lg">
                                    Defina limites e objetivos para cada área da família.
                                </p>
                            </div>

                            <div className="mb-7">
                                <h3 className="mb-4 text-xl font-bold text-black sm:text-2xl">
                                    3. Acompanhe e aprove gastos
                                </h3>
                                <p className="text-base font-medium leading-relaxed text-body-color sm:text-lg">
                                    Requisições, autorizações e saldo da família em tempo real.
                                </p>
                            </div>

                            <div>
                                <h3 className="mb-4 text-xl font-bold text-black sm:text-2xl">
                                    4. Tudo registrado
                                </h3>
                                <p className="text-base font-medium leading-relaxed text-body-color sm:text-lg">
                                    Histórico e relatórios claros, para decisões inteligentes e confiáveis.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HowFunction;
