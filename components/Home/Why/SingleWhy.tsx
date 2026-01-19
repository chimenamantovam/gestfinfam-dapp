import { WhyType } from "@/types/why";

const SingleWhy = ({ why }: { why: WhyType }) => {
    const { icon: Icon, title, paragraph } = why; // renomeamos para 'Icon'

    return (
        <div className="flex flex-col items-center text-center max-w-xs">
            {/* Ícone */}
            <div className="mb-6 flex h-[70px] w-[70px] items-center justify-center rounded-md bg-blue-100">
                <Icon className="h-8 w-8 stroke-blue-700 dark:stroke-blue-500" />
            </div>

            {/* Título */}
            <h3 className="mb-4 text-xl font-bold text-black sm:text-2xl lg:text-xl xl:text-2xl">
                {title}
            </h3>

            {/* Parágrafo */}
            <p className="text-base font-medium leading-relaxed text-body-color">
                {paragraph}
            </p>
        </div>
    );
};

export default SingleWhy;
